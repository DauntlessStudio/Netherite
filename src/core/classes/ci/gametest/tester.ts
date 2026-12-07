import * as path from "@std/path";
import { annotate, appendStepSummary, JSONCParse, Logger, markdownCell, parseScriptDependencies } from "../../../utils/index.ts";
import { Config } from "../../config.ts";
import { Project } from "../../project.ts";
import { BdsConsoleRunner } from "./bds.ts";
import { DEFAULT_TAG, type GameTestResult, type GameTestRunner, toJUnit } from "./runner.ts";
import { currentPlatform, gameVersionOfModule, resolveBdsBuild } from "./version.ts";
import { EULA_ENV, EULA_URL, eulaSource } from "./eula.ts";

export { EULA_ENV, EULA_URL } from "./eula.ts";

/** Where results are written, relative to the project. */
export const RESULTS_FILE = "dist/test-results.xml";
export const LOG_FILE = "dist/gametest.log";

const DEFAULT_TIMEOUT_SECONDS = 600;
const IDLE_MS = 60_000;

export interface TestRunOptions {
    /** The user passed --accept-eula. */
    acceptEula?: boolean;
    /**
     * Called when neither the flag, the environment nor `tests.accept_eula` agree to the EULA.
     * Returns whether the user agreed (the CLI asks in a terminal and saves the answer).
     */
    onEulaRequired?: () => boolean;
    /** Overrides `tests.tags`. */
    tags?: string[];
    /** Prints the server console. */
    verbose?: boolean;
    runner?: GameTestRunner;
}

/**
 * Builds the project with `$BETA` on and runs its GameTests on Bedrock Dedicated Server.
 */
export class Tester {
    public static async run(options: TestRunOptions = {}): Promise<GameTestResult> {
        Config.Beta = true;
        // The build reads netherite.config.ts, and downloads nothing.
        await Project.build({ environment: "development", ignoreSymlinks: true });

        if (Config.Options.type === "skin-pack") throw new Error("Skin packs have no scripts to test.");

        if (!eulaSource(options.acceptEula, Config.Options.tests?.accept_eula) && !options.onEulaRequired?.()) {
            throw new Error(
                `Running GameTests downloads and runs Minecraft Bedrock Dedicated Server, which requires agreeing to the Minecraft EULA (${EULA_URL}) and Privacy Policy. ` +
                `Set tests.accept_eula: true in netherite.config.ts, pass --accept-eula, or set ${EULA_ENV}=true.`,
            );
        }

        const tests = Config.Options.tests ?? {};
        const formatVersion = Config.Options.format_version;
        const modules = this.scriptModules(formatVersion);

        Logger.Spinner.start("Finding a Bedrock Dedicated Server build...");
        const build = await resolveBdsBuild(formatVersion, tests.bds_version, currentPlatform());
        Logger.Spinner.succeed(`Using Bedrock Dedicated Server ${build.version}${build.preview ? " (preview)" : ""}.`);

        const runner = options.runner ?? new BdsConsoleRunner();
        const tags = options.tags?.length ? options.tags : (tests.tags?.length ? tests.tags : [DEFAULT_TAG]);

        Logger.log(`Running GameTests with tag(s) ${tags.join(", ")}...`);
        const result = await runner.run({
            build,
            cacheDir: path.join(Config.NetheriteDirectory, "bds"),
            packs: { behavior: Config.Paths.bp.root, resource: Config.Paths.rp.root },
            modules,
            tags,
            timeoutMs: (tests.timeout_seconds ?? DEFAULT_TIMEOUT_SECONDS) * 1000,
            idleMs: IDLE_MS,
            onLine: options.verbose ? (line) => console.log(Logger.Colors.gray(line)) : undefined,
        });

        Deno.mkdirSync(path.dirname(RESULTS_FILE), { recursive: true });
        Deno.writeTextFileSync(RESULTS_FILE, toJUnit(result));
        Deno.writeTextFileSync(LOG_FILE, result.log);

        return result;
    }

    /**
     * The native script modules in deno.json, which the server must allow. Warns when the GameTest typings were
     * published for a different game version than format_version.
     */
    private static scriptModules(formatVersion: string): string[] {
        let imports: Record<string, string> = {};
        try {
            imports = JSONCParse(Deno.readTextFileSync(path.join(Deno.cwd(), "deno.json"))).imports ?? {};
        } catch (_error) {
            // No deno.json
        }

        const gametest = imports["@minecraft/server-gametest"];
        if (!gametest) {
            Logger.warn("@minecraft/server-gametest is not in deno.json. Run netherite setup-tests to add it.");
        } else {
            const game = gameVersionOfModule(gametest);
            if (game && game !== formatVersion) {
                Logger.warn(`@minecraft/server-gametest in deno.json is for ${game}, but format_version is ${formatVersion}. Its typings may not match the server.`);
            }
        }

        return parseScriptDependencies(imports, { beta: true }).dependencies.map((dependency) => dependency.module_name);
    }

    public static print(result: GameTestResult): void {
        for (const tag of result.tags) {
            if (tag.noTests) Logger.error(`No tests found for tag ${tag.tag}.`);
            for (const outcome of tag.outcomes) {
                if (outcome.passed) Logger.log(`${Logger.Colors.green("PASS")} ${outcome.id}`);
                else Logger.log(`${Logger.Colors.red("FAIL")} ${outcome.id}: ${outcome.message}`);
            }
            const missing = (tag.expected ?? 0) - tag.outcomes.length;
            if (missing > 0) Logger.error(`${missing} test(s) with tag ${tag.tag} started but reported no result.`);
        }

        for (const message of result.scriptErrors) Logger.error(`Script error: ${message}`);

        const outcomes = result.tags.flatMap((tag) => tag.outcomes);
        const passed = outcomes.filter((outcome) => outcome.passed).length;
        Logger.log(`${passed}/${outcomes.length} test(s) passed in ${(result.durationMs / 1000).toFixed(1)}s. Results: ${RESULTS_FILE}, server log: ${LOG_FILE}`);
        if (result.error) Logger.error(result.error);
    }

    /** Writes annotations and a job summary when running in GitHub Actions. */
    public static report(result: GameTestResult): void {
        const outcomes = result.tags.flatMap((tag) => tag.outcomes);
        for (const outcome of outcomes.filter((outcome) => !outcome.passed)) {
            annotate("error", outcome.message ?? "Failed", { title: `GameTest ${outcome.id}` });
        }
        for (const message of result.scriptErrors) annotate("error", message, { title: "Script error" });
        if (result.error) annotate("error", result.error, { title: "GameTest run" });

        const icon = { passed: "✅ Passed", failed: "❌ Failed", error: "⚠️ Could not run" }[result.status];
        const passed = outcomes.filter((outcome) => outcome.passed).length;
        const lines = [
            "### GameTests",
            "",
            `${icon}: ${passed}/${outcomes.length} passed in ${(result.durationMs / 1000).toFixed(1)}s.${result.error ? ` ${markdownCell(result.error)}` : ""}`,
            "",
        ];

        if (outcomes.length) {
            lines.push("| Test | Result |", "| --- | --- |");
            for (const outcome of outcomes) {
                lines.push(`| \`${outcome.id}\` | ${outcome.passed ? "✅" : `❌ ${markdownCell(outcome.message ?? "")}`} |`);
            }
            lines.push("");
        }

        appendStepSummary(lines.join("\n"));
    }
}
