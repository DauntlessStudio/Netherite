import type { BdsBuild } from "./version.ts";
import type { TestOutcome } from "./log.ts";

/**
 * The GameTest tag that matches every registered test. Tests are not tagged `suite:default` automatically, so
 * `gametest runset` without a tag (which uses `suite:default`) finds nothing unless tests add that tag themselves.
 * Checked on BDS 1.26.60.6.
 */
export const DEFAULT_TAG = "suite:all";

export interface GameTestRunOptions {
    build: BdsBuild;
    /** Where servers are downloaded and kept, `~/.netherite/bds`. */
    cacheDir: string;
    /** The built behavior pack and resource pack folders. */
    packs: { behavior?: string; resource?: string };
    /** `@minecraft/*` script modules the packs import, which the server must allow. */
    modules: string[];
    tags: string[];
    /** Fails the run when it takes longer. */
    timeoutMs: number;
    /** Fails a tag when the server prints no GameTest output for this long. */
    idleMs: number;
    /** Called with every console line. */
    onLine?: (line: string) => void;
}

export interface TagResult {
    tag: string;
    /** The test count the server announced, undefined if it announced none. */
    expected?: number;
    noTests: boolean;
    outcomes: TestOutcome[];
}

export interface GameTestResult {
    /** `error` means the run can't be trusted: the server didn't start, the experiment was off, or it timed out. */
    status: "passed" | "failed" | "error";
    tags: TagResult[];
    scriptErrors: string[];
    error?: string;
    /** The full console output. */
    log: string;
    durationMs: number;
}

/**
 * Runs GameTests against a server. {@link BdsConsoleRunner} drives the server console. Mojang's Creator Tools has an
 * `autotest` command that can take its place once it is documented and stable.
 */
export interface GameTestRunner {
    readonly name: string;
    run(options: GameTestRunOptions): Promise<GameTestResult>;
}

/** Decides the status of a finished run. */
export function resultStatus(tags: TagResult[], scriptErrors: string[]): GameTestResult["status"] {
    const failed = tags.some((tag) =>
        tag.noTests ||
        tag.outcomes.some((outcome) => !outcome.passed) ||
        (tag.expected !== undefined && tag.outcomes.length < tag.expected)
    );
    return failed || scriptErrors.length ? "failed" : "passed";
}

function escapeXml(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Formats the results as JUnit XML, which most CI systems display. */
export function toJUnit(result: GameTestResult): string {
    const suites = result.tags.map((tag) => {
        const failures = tag.outcomes.filter((outcome) => !outcome.passed).length;
        const cases = tag.outcomes.map((outcome) => {
            const name = escapeXml(outcome.id);
            if (outcome.passed) return `    <testcase classname="${escapeXml(tag.tag)}" name="${name}"/>`;
            return `    <testcase classname="${escapeXml(tag.tag)}" name="${name}">\n      <failure message="${escapeXml(outcome.message ?? "")}"/>\n    </testcase>`;
        });

        const missing = (tag.expected ?? 0) - tag.outcomes.length;
        if (missing > 0) {
            cases.push(`    <testcase classname="${escapeXml(tag.tag)}" name="missing results">\n      <error message="${missing} test(s) started but reported no result"/>\n    </testcase>`);
        }
        if (tag.noTests) {
            cases.push(`    <testcase classname="${escapeXml(tag.tag)}" name="no tests">\n      <error message="No tests found for tag ${escapeXml(tag.tag)}"/>\n    </testcase>`);
        }

        const errors = (missing > 0 ? 1 : 0) + (tag.noTests ? 1 : 0);
        return `  <testsuite name="${escapeXml(tag.tag)}" tests="${cases.length}" failures="${failures}" errors="${errors}">\n${cases.join("\n")}\n  </testsuite>`;
    });

    if (result.scriptErrors.length) {
        const cases = result.scriptErrors.map((message, i) =>
            `    <testcase classname="scripting" name="script error ${i + 1}">\n      <error message="${escapeXml(message)}"/>\n    </testcase>`
        );
        suites.push(`  <testsuite name="scripting" tests="${cases.length}" failures="0" errors="${cases.length}">\n${cases.join("\n")}\n  </testsuite>`);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="netherite gametest" time="${(result.durationMs / 1000).toFixed(1)}">\n${suites.join("\n")}\n</testsuites>\n`;
}
