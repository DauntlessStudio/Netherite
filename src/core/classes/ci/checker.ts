import * as path from "@std/path";
import { annotate, appendStepSummary, doesPathExist, Logger } from "../../utils/index.ts";

export type CheckStatus = "passed" | "failed" | "skipped";

export interface CheckStepResult {
    name: "check" | "lint";
    status: CheckStatus;
    /** Human readable output, or why the step was skipped. */
    output: string;
}

export interface Diagnostic {
    file: string;
    line: number;
    col: number;
    code: string;
    message: string;
}

/** The script entry point. Everything `deno check` covers is reachable from it, the GameTest suite included. */
export const SCRIPT_ENTRY = "src/behavior_pack/scripts/main.ts";

/**
 * Directories with script sources, which `deno lint` covers. `deno lint` doesn't follow imports, so a module's scripts
 * and tests are listed here explicitly.
 */
export function lintTargets(root: string = Deno.cwd()): string[] {
    const targets = ["src/behavior_pack/scripts", "src/behavior_pack/tests"];

    try {
        for (const entry of Deno.readDirSync(path.join(root, "src/modules"))) {
            if (!entry.isDirectory) continue;
            targets.push(`src/modules/${entry.name}/scripts`, `src/modules/${entry.name}/tests`);
        }
    } catch (_error) {
        // No modules
    }

    return targets.filter((target) => doesPathExist(path.join(root, target)));
}

/**
 * Reads the diagnostics in `deno check` output. Expects output without colors (`NO_COLOR`).
 */
export function parseCheckOutput(output: string): Diagnostic[] {
    const diagnostics: Diagnostic[] = [];
    const pattern = /(TS\d+) \[ERROR\]: ([\s\S]*?)\n\s+at (file:\/\/\/\S+?):(\d+):(\d+)/g;

    for (const match of output.matchAll(pattern)) {
        const [, code, body, url, line, col] = match;
        // The message is followed by the source line and a caret line, which are not part of it.
        const message = body.split("\n").filter((text) => text.trim() && !/^\s*\^+\s*$/.test(text));
        diagnostics.push({
            file: path.fromFileUrl(url),
            line: Number(line),
            col: Number(col),
            code,
            message: (message.length > 1 ? message.slice(0, -1) : message).join("\n").trim(),
        });
    }

    return diagnostics;
}

interface LintJson {
    diagnostics: {
        filename: string;
        range: { start: { line: number; col: number } };
        message: string;
        code: string;
        hint?: string;
    }[];
    errors: { file_path: string; message: string }[];
}

/**
 * Reads the diagnostics in `deno lint --json` output.
 */
export function parseLintOutput(output: string): Diagnostic[] {
    const json: LintJson = JSON.parse(output);

    const diagnostics = json.diagnostics.map((diagnostic) => ({
        file: diagnostic.filename.startsWith("file:") ? path.fromFileUrl(diagnostic.filename) : diagnostic.filename,
        line: diagnostic.range.start.line,
        // deno lint columns start at 0
        col: diagnostic.range.start.col + 1,
        code: diagnostic.code,
        message: diagnostic.hint ? `${diagnostic.message} (${diagnostic.hint})` : diagnostic.message,
    }));

    const errors = json.errors.map((error) => ({ file: error.file_path, line: 1, col: 1, code: "parse", message: error.message }));

    return [...diagnostics, ...errors];
}

/**
 * Runs `deno check` and `deno lint` on the project's scripts.
 */
export class Checker {
    public static async run(options: { check?: boolean; lint?: boolean } = {}): Promise<CheckStepResult[]> {
        const results: CheckStepResult[] = [];

        if (!doesPathExist(path.join(Deno.cwd(), SCRIPT_ENTRY))) {
            const output = `${SCRIPT_ENTRY} does not exist`;
            if (options.check !== false) results.push({ name: "check", status: "skipped", output });
            if (options.lint !== false) results.push({ name: "lint", status: "skipped", output });
            return results;
        }

        if (options.check !== false) results.push(await this.check());
        if (options.lint !== false) results.push(await this.lint());

        return results;
    }

    public static async check(): Promise<CheckStepResult> {
        const result = await new Deno.Command("deno", {
            args: ["check", SCRIPT_ENTRY],
            env: { NO_COLOR: "1" },
        }).output();

        const output = new TextDecoder().decode(result.stdout) + new TextDecoder().decode(result.stderr);
        const diagnostics = parseCheckOutput(output);
        diagnostics.forEach((diagnostic) => this.annotate(diagnostic));

        return { name: "check", status: result.success ? "passed" : "failed", output: output.trim() };
    }

    public static async lint(): Promise<CheckStepResult> {
        const targets = lintTargets();
        if (!targets.length) return { name: "lint", status: "skipped", output: "No script directories to lint" };

        const result = await new Deno.Command("deno", { args: ["lint", "--json", ...targets] }).output();
        const stdout = new TextDecoder().decode(result.stdout);

        let diagnostics: Diagnostic[];
        try {
            diagnostics = parseLintOutput(stdout);
        } catch (_error) {
            // Not JSON: deno failed before linting, for example on an invalid config.
            const output = stdout + new TextDecoder().decode(result.stderr);
            return { name: "lint", status: result.success ? "passed" : "failed", output: output.trim() };
        }

        diagnostics.forEach((diagnostic) => this.annotate(diagnostic));

        const cwd = Deno.cwd();
        const output = diagnostics
            .map((d) => `${path.relative(cwd, d.file)}:${d.line}:${d.col} ${Logger.Colors.yellow(d.code)} ${d.message}`)
            .join("\n");

        return {
            name: "lint",
            status: result.success ? "passed" : "failed",
            output: output || `Linted ${targets.join(", ")}`,
        };
    }

    /** Writes the results to the GitHub job summary. */
    public static summarize(results: CheckStepResult[]): void {
        const icon: Record<CheckStatus, string> = { passed: "✅", failed: "❌", skipped: "⏭️" };
        const rows = results.map((result) => `| deno ${result.name} | ${icon[result.status]} ${result.status} |`);
        appendStepSummary(["### Script checks", "", "| Step | Result |", "| --- | --- |", ...rows, ""].join("\n"));
    }

    private static annotate(diagnostic: Diagnostic): void {
        annotate("error", diagnostic.message, {
            file: path.relative(Deno.cwd(), diagnostic.file).replace(/\\/g, "/"),
            line: diagnostic.line,
            col: diagnostic.col,
            title: diagnostic.code,
        });
    }
}
