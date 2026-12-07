/**
 * Parses Bedrock Dedicated Server console output during a GameTest run.
 *
 * Mojang doesn't document these lines. The formats below were observed on BDS 1.26 and match those parsed by
 * bds-runner (https://github.com/bedrock-core/bds-runner, MIT) and bedrock-addon-helper
 * (https://github.com/KurtThiemann/bedrock-addon-helper).
 */
export type GameTestEvent =
    | { kind: "ready" }
    | { kind: "experiments"; experiments: string[] }
    | { kind: "expected"; count: number; tag: string }
    | { kind: "no-tests"; tag: string }
    | { kind: "loaded"; id: string }
    | { kind: "passed"; id: string }
    | { kind: "failed"; id: string; message: string }
    | { kind: "script-error"; message: string }
    | { kind: "quit" };

const PATTERNS: [RegExp, (match: RegExpMatchArray) => GameTestEvent][] = [
    [/Server started\./, () => ({ kind: "ready" })],
    [/Experiment\(s\) active:\s*(.+?)\s*$/, (m) => ({ kind: "experiments", experiments: m[1].split(/[\s,]+/).filter(Boolean) })],
    [/Running\s+(\d+)\s+tests?\s+with\s+tag\s+'([^']*)'/, (m) => ({ kind: "expected", count: Number(m[1]), tag: m[2] })],
    [/No tests found for tag\s+'([^']*)'/, (m) => ({ kind: "no-tests", tag: m[1] })],
    [/onTestStructureLoaded:\s*(\S+)/, (m) => ({ kind: "loaded", id: m[1] })],
    [/onTestPassed:\s*(\S+)/, (m) => ({ kind: "passed", id: m[1] })],
    [/onTestFailed:\s*(\S+)\s+-\s+(.*)$/, (m) => ({ kind: "failed", id: m[1], message: m[2].trim() })],
    [/\bERROR\]\s*\[Scripting\]\s*(?:\[[^\]]*\]\s*)?(.+?)\s*$/, (m) => ({ kind: "script-error", message: m[1] })],
    [/Quit correctly/, () => ({ kind: "quit" })],
];

export function parseLine(line: string): GameTestEvent | undefined {
    for (const [pattern, toEvent] of PATTERNS) {
        const match = line.match(pattern);
        if (match) return toEvent(match);
    }
    return undefined;
}

export interface TestOutcome {
    id: string;
    passed: boolean;
    message?: string;
}

/**
 * Collects the results of one `gametest runset <tag>`.
 */
export class TagRun {
    public expected?: number;
    public noTests = false;
    public readonly outcomes: TestOutcome[] = [];
    public readonly loaded = new Set<string>();

    constructor(public readonly tag: string) {}

    /** Applies an event. Returns true when it belonged to this run. */
    public apply(event: GameTestEvent): boolean {
        switch (event.kind) {
            case "expected":
                if (event.tag !== this.tag) return false;
                this.expected = event.count;
                return true;
            case "no-tests":
                if (event.tag !== this.tag) return false;
                this.noTests = true;
                return true;
            case "loaded":
                this.loaded.add(event.id);
                return true;
            case "passed":
                this.outcomes.push({ id: event.id, passed: true });
                return true;
            case "failed":
                this.outcomes.push({ id: event.id, passed: false, message: event.message });
                return true;
            default:
                return false;
        }
    }

    /** Every announced test has a result, or the tag has no tests. */
    public get finished(): boolean {
        return this.noTests || (this.expected !== undefined && this.outcomes.length >= this.expected);
    }
}
