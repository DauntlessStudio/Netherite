import * as path from "@std/path";
import { appendStepSummary, annotate, Logger, markdownCell } from "../utils/index.ts";
import { Config } from "./config.ts";
import { Project } from "./project.ts";
import {
    CREATOR_TOOLS_VERSION,
    defaultSuite,
    failingIssues,
    filterIssues,
    type IgnoredIssue,
    issueId,
    MCT_EXIT_HAS_ERRORS,
    parseReport,
    resolveIgnoreRules,
    SEVERITY_RANK,
    type ValidationIssue,
} from "./ci/validation.ts";

export interface ValidateRunOptions {
    /** Extra ignore rule groups from `validate.profiles`. */
    profiles?: string[];
    /** Builds with `-beta` script modules, like `build --beta`. */
    beta?: boolean;
}

export interface ValidationResult {
    /** False when validation could not run at all, for example without Node.js. */
    ran: boolean;
    success: boolean;
    suite: string;
    kept: ValidationIssue[];
    ignored: IgnoredIssue[];
    failing: ValidationIssue[];
    /** Why validation could not run. */
    error?: string;
}

/**
 * Validates the built project with Mojang's Creator Tools (`mct validate`) and filters the results with the rules in
 * `netherite.config.ts`.
 */
export class Validator {
    public static async validate(options: ValidateRunOptions = {}): Promise<ValidationResult> {
        // Fail before building when validation can't run.
        await Config.ingestConfig("production");

        const validateOptions = Config.Options.validate;
        const suite = validateOptions?.suite ?? defaultSuite(Config.Options.type);
        const result: ValidationResult = { ran: false, success: false, suite, kept: [], ignored: [], failing: [] };

        let rules;
        try {
            rules = resolveIgnoreRules(validateOptions, options.profiles);
        } catch (error) {
            return { ...result, error: (error as Error).message };
        }

        try {
            await new Deno.Command("npx", { args: ["--version"], stdout: "null", stderr: "null" }).output();
        } catch (_error) {
            return { ...result, error: "npx was not found. Install Node.js (https://nodejs.org) to validate with Minecraft Creator Tools." };
        }

        Config.Beta = options.beta ?? false;
        // A production build is what ships. The junctions aren't needed and don't exist in CI.
        await Project.build({ environment: "production", ignoreSymlinks: true });

        const outDir = await Deno.makeTempDir({ prefix: "netherite_validate_" });

        try {
            Logger.Spinner.start(`Validating with Minecraft Creator Tools ${CREATOR_TOOLS_VERSION} (${suite} suite)...`);

            const output = await new Deno.Command("npx", {
                args: [
                    "-y",
                    `@minecraft/creator-tools@${CREATOR_TOOLS_VERSION}`,
                    "validate", suite,
                    "-i", path.join(Deno.cwd(), "dist", "Content"),
                    "-o", outDir,
                ],
            }).output();

            if (!output.success && output.code !== MCT_EXIT_HAS_ERRORS) {
                Logger.Spinner.fail("Minecraft Creator Tools failed to run.");
                const stderr = new TextDecoder().decode(output.stderr).trim();
                const stdout = new TextDecoder().decode(output.stdout).trim();
                return { ...result, error: `mct exited with code ${output.code}\n${stderr || stdout}` };
            }

            const report = Deno.readDirSync(outDir).find((entry) => entry.isFile && entry.name.endsWith(".csv"));
            if (!report) {
                Logger.Spinner.fail("Minecraft Creator Tools did not write a report.");
                return { ...result, error: `No CSV report was written to ${outDir}` };
            }

            Logger.Spinner.succeed("Finished Minecraft Creator Tools validation.");

            const issues = parseReport(Deno.readTextFileSync(path.join(outDir, report.name)));
            const { kept, ignored } = filterIssues(issues, rules);
            const failing = failingIssues(kept, validateOptions?.fail_on);

            return { ran: true, success: failing.length === 0, suite, kept, ignored, failing };
        } finally {
            await Deno.remove(outDir, { recursive: true }).catch(() => {});
        }
    }

    /**
     * Prints the results. Recommendations and info only appear with `verbose`.
     */
    public static print(result: ValidationResult, verbose: boolean = false): void {
        const colors = Logger.Colors;
        const color = { error: colors.red, warning: colors.yellow, recommendation: colors.cyan, info: colors.gray };

        const shown = result.kept
            .filter((issue) => verbose || SEVERITY_RANK[issue.severity] >= SEVERITY_RANK.warning)
            .sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

        for (const issue of shown) {
            const where = issue.path ? ` ${colors.gray(issue.path)}` : "";
            const data = issue.data ? colors.gray(` (${issue.data})`) : "";
            Logger.log(`${color[issue.severity](issue.severity.toUpperCase())} [${issueId(issue)}]${where}: ${issue.message}${data}`);
        }

        const hidden = result.kept.length - shown.length;
        if (hidden > 0) Logger.log(colors.gray(`${hidden} recommendation/info result(s) hidden, use --verbose to show them.`));

        if (result.ignored.length) {
            Logger.log(colors.gray(`${result.ignored.length} result(s) ignored by netherite.config.ts:`));
            const byRule = Map.groupBy(result.ignored, (ignored) => ignored.rule);
            for (const [rule, ignored] of byRule) {
                const target = [rule.generator, rule.index, rule.path].filter((part) => part !== undefined).join(" ");
                Logger.log(colors.gray(`  ${target}: ${ignored.length}${rule.reason ? ` (${rule.reason})` : ""}`));
            }
        }
    }

    /**
     * Writes annotations and a job summary when running in GitHub Actions.
     */
    public static report(result: ValidationResult): void {
        for (const issue of result.kept) {
            if (SEVERITY_RANK[issue.severity] < SEVERITY_RANK.warning) continue;
            const failing = result.failing.includes(issue);
            annotate(failing ? "error" : "warning", `${issue.message}${issue.data ? ` (${issue.data})` : ""}${issue.path ? `\n${issue.path}` : ""}`, {
                title: `Creator Tools ${issueId(issue)}`,
            });
        }

        const count = (severity: string) => result.kept.filter((issue) => issue.severity === severity).length;
        const lines = [
            "### Minecraft Creator Tools validation",
            "",
            `${result.success ? "✅ Passed" : "❌ Failed"}: ${count("error")} error(s), ${count("warning")} warning(s), ${count("recommendation")} recommendation(s), ${result.ignored.length} ignored. Suite: \`${result.suite}\`.`,
            "",
        ];

        const listed = result.kept.filter((issue) => SEVERITY_RANK[issue.severity] >= SEVERITY_RANK.warning);
        if (listed.length) {
            lines.push("| Severity | Id | Path | Message |", "| --- | --- | --- | --- |");
            for (const issue of listed) {
                lines.push(`| ${issue.severity} | \`${issueId(issue)}\` | ${markdownCell(issue.path)} | ${markdownCell(issue.message + (issue.data ? ` (${issue.data})` : ""))} |`);
            }
            lines.push("");
        }

        appendStepSummary(lines.join("\n"));
    }
}
