import { globToRegExp } from "@std/path/posix";
import type { ValidateIgnore, ValidateOptions } from "../project.ts";

/**
 * The Creator Tools version `netherite validate` runs. Pinned, because the report format is not stable between
 * versions: bump it deliberately and check the parser against a fresh report.
 * @see https://github.com/Mojang/minecraft-creator-tools
 */
export const CREATOR_TOOLS_VERSION = "0.23.0";

/** `mct validate` exits with this code when the project has errors. */
export const MCT_EXIT_HAS_ERRORS = 4;

export type ValidationSeverity = "error" | "warning" | "recommendation" | "info";

export const SEVERITY_RANK: Record<ValidationSeverity, number> = {
    info: 0,
    recommendation: 1,
    warning: 2,
    error: 3,
};

/**
 * One result row of a Creator Tools report.
 */
export interface ValidationIssue {
    /** The generator that reported it, such as `JSONF`. */
    generator: string;
    /** The check number within the generator, such as `401`. */
    index: number;
    severity: ValidationSeverity;
    message: string;
    /** Extra detail, often the JSON parse error or the item that failed. */
    data: string;
    /** The file, relative to the validated folder, such as `/behavior_packs/demo_bp/entities/x.json`. Can be empty. */
    path: string;
}

export interface IgnoredIssue {
    issue: ValidationIssue;
    rule: ValidateIgnore;
}

/**
 * Maps the CSV `Type` column to a severity. Other types (`Test success`, `Test fail`, `Unknown`) are summaries, not
 * issues: a `Test fail` row only repeats the count of the error rows of its generator.
 */
const CSV_SEVERITY: Record<string, ValidationSeverity> = {
    "Error": "error",
    "Warning": "warning",
    "Recommendation": "recommendation",
    "Info": "info",
};

/**
 * Parses CSV with quoted fields, `""` escapes and CRLF or LF line ends.
 */
export function parseCsv(text: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (quoted) {
            if (char === '"' && text[i + 1] === '"') {
                field += '"';
                i++;
            } else if (char === '"') {
                quoted = false;
            } else {
                field += char;
            }
            continue;
        }

        if (char === '"') {
            quoted = true;
        } else if (char === ",") {
            row.push(field);
            field = "";
        } else if (char === "\n" || char === "\r") {
            if (char === "\r" && text[i + 1] === "\n") i++;
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
        } else {
            field += char;
        }
    }

    if (field || row.length) {
        row.push(field);
        rows.push(row);
    }

    return rows;
}

/**
 * Reads the issues in a Creator Tools CSV report (`mct validate -o <dir>` writes `<dir>/<project>.csv`).
 * The columns are `Test,TestId,Type,Item,Message,Data,Path`.
 */
export function parseReport(csv: string): ValidationIssue[] {
    const [header, ...rows] = parseCsv(csv);
    if (!header) return [];

    const expected = ["Test", "TestId", "Type", "Item", "Message", "Data", "Path"];
    if (expected.some((name, i) => header[i] !== name)) {
        throw new Error(`Unexpected Creator Tools report columns: ${header.join(",")}`);
    }

    const issues: ValidationIssue[] = [];

    for (const row of rows) {
        const severity = CSV_SEVERITY[row[2] ?? ""];
        if (!severity) continue;

        // Creator Tools doesn't quote every Data value, so one with commas (`1,21,0`) spills into the next columns
        // and moves Path. The path is the last field that is one: report paths start with `/`.
        const tail = row.slice(5);
        const pathIndex = tail.findLastIndex((field) => field.startsWith("/"));
        const path = pathIndex === -1 ? "" : tail[pathIndex];
        const data = pathIndex === -1 ? (tail[0] ?? "") : tail.slice(0, pathIndex).join(",");

        issues.push({
            generator: row[0] ?? "",
            index: Number(row[1] ?? NaN),
            severity,
            message: row[4] ?? "",
            data,
            path,
        });
    }

    return issues;
}

/**
 * Whether an ignore rule matches an issue. Every field the rule gives must match.
 */
export function matchesIgnore(issue: ValidationIssue, rule: ValidateIgnore): boolean {
    if (rule.generator.toUpperCase() !== issue.generator.toUpperCase()) return false;
    if (rule.index !== undefined && rule.index !== issue.index) return false;

    if (rule.path !== undefined) {
        const glob = rule.path.replace(/\\/g, "/");
        // Report paths start with `/`. A rule doesn't have to, so `behavior_packs/**` and `/behavior_packs/**` are the same.
        const target = issue.path.replace(/^\/+/, "");
        if (!globToRegExp(glob.replace(/^\/+/, ""), { extended: true, globstar: true }).test(target)) return false;
    }

    return true;
}

/**
 * The ignore rules that apply: the config's `ignore` list plus the named profiles.
 * @throws When a profile is not defined in the config.
 */
export function resolveIgnoreRules(options: ValidateOptions | undefined, profiles: string[] = []): ValidateIgnore[] {
    const rules = [...(options?.ignore ?? [])];

    for (const profile of profiles) {
        const extra = options?.profiles?.[profile];
        if (!extra) {
            const known = Object.keys(options?.profiles ?? {});
            throw new Error(`Unknown validate profile "${profile}". ${known.length ? `Defined profiles: ${known.join(", ")}` : "No profiles are defined in netherite.config.ts"}`);
        }
        rules.push(...extra);
    }

    return rules;
}

/**
 * Splits issues into those that remain and those an ignore rule hides. The first matching rule is reported.
 */
export function filterIssues(issues: ValidationIssue[], rules: ValidateIgnore[]): { kept: ValidationIssue[]; ignored: IgnoredIssue[] } {
    const kept: ValidationIssue[] = [];
    const ignored: IgnoredIssue[] = [];

    for (const issue of issues) {
        const rule = rules.find((candidate) => matchesIgnore(issue, candidate));
        if (rule) ignored.push({ issue, rule });
        else kept.push(issue);
    }

    return { kept, ignored };
}

/**
 * The issues at or above the failing severity.
 */
export function failingIssues(issues: ValidationIssue[], failOn: ValidateOptions["fail_on"] = "error"): ValidationIssue[] {
    const threshold = SEVERITY_RANK[failOn];
    return issues.filter((issue) => SEVERITY_RANK[issue.severity] >= threshold);
}

/** The id Creator Tools shows for an issue, such as `JSONF,401`. */
export function issueId(issue: ValidationIssue): string {
    return `${issue.generator},${issue.index}`;
}

/** The default suite for a project type. */
export function defaultSuite(type: string): NonNullable<ValidateOptions["suite"]> {
    return type === "add-on" ? "addon" : "main";
}
