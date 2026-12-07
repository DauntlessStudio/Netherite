import { assertEquals, assertThrows } from "@std/assert";
import * as path from "@std/path";
import {
    defaultSuite,
    failingIssues,
    filterIssues,
    issueId,
    matchesIgnore,
    parseCsv,
    parseReport,
    resolveIgnoreRules,
    type ValidationIssue,
} from "../../src/core/classes/ci/validation.ts";

const fixture = Deno.readTextFileSync(path.join(path.dirname(path.fromFileUrl(import.meta.url)), "../fixtures/validate/report.csv"));

const issue = (overrides: Partial<ValidationIssue> = {}): ValidationIssue => ({
    generator: "JSONF",
    index: 401,
    severity: "error",
    message: "Could not parse JSON",
    data: "",
    path: "/behavior_packs/demo_bp/entities/bad.json",
    ...overrides,
});

Deno.test("parseCsv handles quotes, escaped quotes, empty fields and CRLF", () => {
    assertEquals(parseCsv('a,"b, c","say ""hi"""\r\n,,"x"\n'), [["a", "b, c", 'say "hi"'], ["", "", "x"]]);
});

Deno.test("parseReport keeps issues and drops summary rows", () => {
    const issues = parseReport(fixture);
    const errors = issues.filter((issue) => issue.severity === "error");

    assertEquals(errors.map(issueId), ["CBFG,102", "JSONF,401", "VALFILE,102"]);
    assertEquals(issues.filter((issue) => issue.severity === "warning").map(issueId), ["CPACKICON,101"]);
    // "Test fail" rows only count the errors of a generator.
    assertEquals(issues.some((issue) => issue.index === 0), false);

    const jsonf = errors.find((issue) => issue.generator === "JSONF")!;
    assertEquals(jsonf.path, "/behavior_packs/tbp/entities/bad.json");
    assertEquals(jsonf.data, "entity/entity_behavior_document");
});

Deno.test("parseReport finds the path when an unquoted Data value has commas", () => {
    const issues = parseReport(fixture);
    const engine = issues.find((issue) => issue.generator === "MINENGINEVER")!;

    assertEquals(engine.path, "/behavior_packs/tbp/manifest.json");
    assertEquals(engine.data, "1,21,0");
});

Deno.test("parseReport rejects an unknown report format", () => {
    assertThrows(() => parseReport("Name,Value\nx,1\n"), Error, "Unexpected Creator Tools report columns");
});

Deno.test("matchesIgnore needs every given field to match", () => {
    assertEquals(matchesIgnore(issue(), { generator: "JSONF" }), true);
    assertEquals(matchesIgnore(issue(), { generator: "jsonf" }), true);
    assertEquals(matchesIgnore(issue(), { generator: "CBFG" }), false);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", index: 401 }), true);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", index: 402 }), false);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", path: "**/entities/*.json" }), true);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", path: "/behavior_packs/**" }), true);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", path: "behavior_packs/**" }), true);
    assertEquals(matchesIgnore(issue(), { generator: "JSONF", path: "**/items/*.json" }), false);
    assertEquals(matchesIgnore(issue({ path: "" }), { generator: "JSONF", path: "**/*.json" }), false);
});

Deno.test("filterIssues reports the first matching rule", () => {
    const rules = [{ generator: "CPACKICON", reason: "icon comes later" }, { generator: "JSONF" }];
    const { kept, ignored } = filterIssues([issue(), issue({ generator: "CPACKICON", index: 101 }), issue({ generator: "CBFG" })], rules);

    assertEquals(kept.map(issueId), ["CBFG,401"]);
    assertEquals(ignored.map(({ issue, rule }) => [issueId(issue), rule.reason]), [["JSONF,401", undefined], ["CPACKICON,101", "icon comes later"]]);
});

Deno.test("resolveIgnoreRules adds profiles and rejects unknown ones", () => {
    const options = { ignore: [{ generator: "A" }], profiles: { alpha: [{ generator: "B" }] } };

    assertEquals(resolveIgnoreRules(options).map((rule) => rule.generator), ["A"]);
    assertEquals(resolveIgnoreRules(options, ["alpha"]).map((rule) => rule.generator), ["A", "B"]);
    assertThrows(() => resolveIgnoreRules(options, ["beta"]), Error, "Defined profiles: alpha");
    assertThrows(() => resolveIgnoreRules(undefined, ["beta"]), Error, "No profiles are defined");
});

Deno.test("failingIssues uses the fail_on threshold", () => {
    const issues = [issue(), issue({ severity: "warning" }), issue({ severity: "recommendation" }), issue({ severity: "info" })];

    assertEquals(failingIssues(issues).map((issue) => issue.severity), ["error"]);
    assertEquals(failingIssues(issues, "warning").map((issue) => issue.severity), ["error", "warning"]);
});

Deno.test("defaultSuite validates add-ons with the addon suite", () => {
    assertEquals(defaultSuite("add-on"), "addon");
    assertEquals(defaultSuite("world"), "main");
});
