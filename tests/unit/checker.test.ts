import { assertEquals } from "@std/assert";
import * as path from "@std/path";
import { lintTargets, parseCheckOutput, parseLintOutput } from "../../src/core/classes/ci/checker.ts";
import { formatAnnotation } from "../../src/core/utils/github_actions.ts";
import { withTempCwd } from "../helpers/options.ts";

const file = path.join(Deno.cwd(), "src", "behavior_pack", "scripts", "main.ts");
const url = path.toFileUrl(file).href;

Deno.test("parseCheckOutput reads deno check errors without the source and caret lines", () => {
    const output = [
        "Check src/behavior_pack/scripts/main.ts",
        "TS2322 [ERROR]: Type 'string' is not assignable to type 'number'.",
        `const a: number = "x";`,
        "      ^",
        `    at ${url}:3:7`,
        "",
        "error: Type checking failed.",
    ].join("\n");

    assertEquals(parseCheckOutput(output), [{
        file,
        line: 3,
        col: 7,
        code: "TS2322",
        message: "Type 'string' is not assignable to type 'number'.",
    }]);
});

Deno.test("parseLintOutput reads deno lint --json with 1-based columns", () => {
    const output = JSON.stringify({
        version: 1,
        diagnostics: [{ filename: url, range: { start: { line: 2, col: 4 } }, message: "`b` is never reassigned", code: "prefer-const", hint: "Use `const` instead" }],
        errors: [],
    });

    assertEquals(parseLintOutput(output), [{ file, line: 2, col: 5, code: "prefer-const", message: "`b` is never reassigned (Use `const` instead)" }]);
});

Deno.test("lintTargets lists the script and test folders that exist, including modules", async () => {
    await withTempCwd((dir) => {
        Deno.mkdirSync(path.join(dir, "src/behavior_pack/scripts"), { recursive: true });
        Deno.mkdirSync(path.join(dir, "src/modules/Blocky/tests"), { recursive: true });
        Deno.mkdirSync(path.join(dir, "src/modules/Other/RP"), { recursive: true });

        assertEquals(lintTargets(dir), ["src/behavior_pack/scripts", "src/modules/Blocky/tests"]);
    });
});

Deno.test("formatAnnotation escapes data and properties", () => {
    assertEquals(
        formatAnnotation("error", "50% done\nnext", { file: "a,b:c.ts", line: 3, title: undefined }),
        "::error file=a%2Cb%3Ac.ts,line=3::50%25 done%0Anext",
    );
    assertEquals(formatAnnotation("warning", "plain"), "::warning::plain");
});
