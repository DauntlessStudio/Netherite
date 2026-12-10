import { assertEquals, assertRejects, assertStringIncludes } from "@std/assert";
import encoded from "../../src/templates/encoded.ts";
import { enableBetaApis, floorStructure, readLevelDat, readNbt, TagType, writeLevelDat } from "../../src/core/classes/ci/gametest/nbt.ts";
import { parseLine, TagRun } from "../../src/core/classes/ci/gametest/log.ts";
import { type GameTestResult, resultStatus, toJUnit } from "../../src/core/classes/ci/gametest/runner.ts";
import { updateProperties } from "../../src/core/classes/ci/gametest/bds.ts";
import {
    bdsUrl,
    BDS_LINKS_API,
    compareVersions,
    type Fetch,
    gameVersionOfModule,
    minimumDependencyAgeMs,
    npmReleases,
    pickGametestVersion,
    resolveBdsBuild,
} from "../../src/core/classes/ci/gametest/version.ts";

const levelDat = () => Uint8Array.from(atob(encoded["level.dat"]), (c) => c.charCodeAt(0));

function experiments(bytes: Uint8Array): Record<string, number> {
    const tag = readLevelDat(bytes).nbt.root.get("experiments");
    if (tag?.type !== TagType.Compound) return {};
    return Object.fromEntries([...tag.value].map(([key, value]) => [key, value.value as number]));
}

Deno.test("level.dat survives a read and write unchanged", () => {
    const bytes = levelDat();
    assertEquals(writeLevelDat(readLevelDat(bytes)), bytes);
});

Deno.test("enableBetaApis turns on the gametest experiment and the saved-with-experiments flags", () => {
    const level = enableBetaApis(readLevelDat(levelDat()), { flat: true });
    const written = writeLevelDat(level);

    const flags = experiments(written);
    assertEquals(flags.gametest, 1);
    assertEquals(flags.experiments_ever_used, 1);
    assertEquals(flags.saved_with_toggled_experiments, 1);
    // The header length follows the new body.
    assertEquals(new DataView(written.buffer).getUint32(4, true), written.byteLength - 8);
    assertEquals(readLevelDat(written).nbt.root.get("Generator")?.value, 2);
});

Deno.test("floorStructure is a structure of the given size with a stone floor", () => {
    const { root } = readNbt(floorStructure([2, 2, 2]));
    const size = root.get("size");
    assertEquals(size?.type === TagType.List ? size.value.items.map((item) => item.value) : [], [2, 2, 2]);

    const structure = root.get("structure");
    if (structure?.type !== TagType.Compound) throw new Error("no structure");
    const indices = structure.value.get("block_indices");
    if (indices?.type !== TagType.List) throw new Error("no indices");
    const layer = indices.value.items[0];
    // x, then y, then z: y = 0 is stone (palette 1), y = 1 is air (palette 0).
    assertEquals(layer.type === TagType.List ? layer.value.items.map((item) => item.value) : [], [1, 1, 0, 0, 1, 1, 0, 0]);
});

Deno.test("parseLine reads the GameTest console lines", () => {
    assertEquals(parseLine("[2026-01-01 00:00:00:000 INFO] Server started."), { kind: "ready" });
    assertEquals(parseLine("[INFO] Experiment(s) active: gtst"), { kind: "experiments", experiments: ["gtst"] });
    assertEquals(parseLine("[INFO] Running 3 tests with tag 'suite:default'..."), { kind: "expected", count: 3, tag: "suite:default" });
    assertEquals(parseLine("[INFO] No tests found for tag 'smoke'"), { kind: "no-tests", tag: "smoke" });
    assertEquals(parseLine("onTestPassed: demo:example"), { kind: "passed", id: "demo:example" });
    assertEquals(
        parseLine("onTestFailed: demo:door - GameTestError: Expected door to open (at 1,2,3)"),
        { kind: "failed", id: "demo:door", message: "GameTestError: Expected door to open (at 1,2,3)" },
    );
    assertEquals(parseLine("[2026 ERROR] [Scripting] [demo] TypeError: x is undefined"), { kind: "script-error", message: "TypeError: x is undefined" });
    assertEquals(parseLine("Quit correctly"), { kind: "quit" });
    assertEquals(parseLine("[INFO] Player connected"), undefined);
});

Deno.test("TagRun finishes when every announced test has a result", () => {
    const run = new TagRun("suite:default");
    assertEquals(run.apply({ kind: "expected", count: 2, tag: "other" }), false);
    run.apply({ kind: "expected", count: 2, tag: "suite:default" });
    run.apply({ kind: "passed", id: "a" });
    assertEquals(run.finished, false);
    run.apply({ kind: "failed", id: "b", message: "nope" });
    assertEquals(run.finished, true);

    const empty = new TagRun("smoke");
    empty.apply({ kind: "no-tests", tag: "smoke" });
    assertEquals(empty.finished, true);
});

Deno.test("resultStatus fails on failures, missing results, empty tags and script errors", () => {
    const pass = { tag: "t", expected: 1, noTests: false, outcomes: [{ id: "a", passed: true }] };
    assertEquals(resultStatus([pass], []), "passed");
    assertEquals(resultStatus([{ ...pass, outcomes: [{ id: "a", passed: false }] }], []), "failed");
    assertEquals(resultStatus([{ ...pass, expected: 2 }], []), "failed");
    assertEquals(resultStatus([{ ...pass, noTests: true, expected: undefined, outcomes: [] }], []), "failed");
    assertEquals(resultStatus([pass], ["TypeError"]), "failed");
});

Deno.test("toJUnit escapes messages and reports missing results", () => {
    const result: GameTestResult = {
        status: "failed",
        tags: [{ tag: "suite:default", expected: 3, noTests: false, outcomes: [{ id: "a", passed: true }, { id: "b", passed: false, message: `<"bad" & worse>` }] }],
        scriptErrors: [],
        log: "",
        durationMs: 1500,
    };

    const xml = toJUnit(result);
    assertStringIncludes(xml, `<testsuite name="suite:default" tests="3" failures="1" errors="1">`);
    assertStringIncludes(xml, `message="&lt;&quot;bad&quot; &amp; worse&gt;"`);
    assertStringIncludes(xml, `1 test(s) started but reported no result`);
});

Deno.test("updateProperties replaces existing keys and appends missing ones", () => {
    const text = "# comment\nlevel-name=Bedrock level\nallow-cheats=false\nserver-port=19132";
    assertEquals(
        updateProperties(text, { "level-name": "netherite_test", "allow-cheats": "true", "level-type": "FLAT" }),
        "# comment\nlevel-name=netherite_test\nallow-cheats=true\nserver-port=19132\nlevel-type=FLAT",
    );
});

Deno.test("gameVersionOfModule and pickGametestVersion follow format_version", () => {
    assertEquals(gameVersionOfModule("npm:@minecraft/server-gametest@1.0.0-beta.1.21.90-stable"), "1.21.90");
    assertEquals(gameVersionOfModule("1.0.0-beta"), undefined);

    const versions = ["1.0.0-beta.1.21.80-stable", "1.0.0-beta.1.21.90-stable", "1.0.0-beta.1.21.90-preview.25", "1.0.0-beta.1.21.92-stable"];
    assertEquals(pickGametestVersion("1.21.90", versions), { version: "1.0.0-beta.1.21.90-stable", exact: true });
    assertEquals(pickGametestVersion("1.21.91", versions), { version: "1.0.0-beta.1.21.90-stable", exact: false });
    assertEquals(pickGametestVersion("1.20.0", versions), undefined);
    assertEquals(compareVersions("1.21.100", "1.21.90") > 0, true);
});

/** A fetch that answers HEAD requests for the listed URLs and the links API with the given latest builds. */
function stubFetch(existing: string[], latest: Record<string, string> = {}): Fetch {
    return (input: string) => {
        if (input === BDS_LINKS_API) {
            const links = Object.entries(latest).map(([downloadType, downloadUrl]) => ({ downloadType, downloadUrl }));
            return Promise.resolve(Response.json({ result: { links } }));
        }
        return Promise.resolve(new Response(null, { status: existing.includes(input) ? 200 : 404 }));
    };
}

Deno.test("resolveBdsBuild uses the latest release when it matches format_version", async () => {
    const url = bdsUrl("1.21.90.4", "linux");
    const build = await resolveBdsBuild("1.21.90", undefined, "linux", stubFetch([], { serverBedrockLinux: url }));
    assertEquals(build, { version: "1.21.90.4", preview: false, platform: "linux", url });
});

Deno.test("resolveBdsBuild probes for the newest build of an older format_version", async () => {
    const latest = { serverBedrockLinux: bdsUrl("1.26.66.1", "linux") };
    const build = await resolveBdsBuild("1.21.90", undefined, "linux", stubFetch([bdsUrl("1.21.90.3", "linux"), bdsUrl("1.21.90.4", "linux")], latest));
    assertEquals(build.version, "1.21.90.4");
});

Deno.test("resolveBdsBuild honours tests.bds_version", async () => {
    const preview = bdsUrl("1.27.0.20", "windows", true);
    assertEquals((await resolveBdsBuild("1.21.90", "1.27.0.20", "windows", stubFetch([preview]))).preview, true);
    assertEquals((await resolveBdsBuild("1.21.90", "preview", "windows", stubFetch([], { serverBedrockPreviewWindows: preview }))).version, "1.27.0.20");
    await assertRejects(() => resolveBdsBuild("1.21.90", "1.21", "linux", stubFetch([])), Error, "Invalid tests.bds_version");
});

Deno.test("resolveBdsBuild explains how to fix a format_version with no server", async () => {
    await assertRejects(() => resolveBdsBuild("1.0.0", undefined, "linux", stubFetch([])), Error, "Set tests.bds_version");
});

Deno.test("minimumDependencyAgeMs reads deno.json's minimumDependencyAge like Deno", () => {
    const day = 24 * 60 * 60 * 1000;
    const spec = "npm:@minecraft/server-gametest";
    assertEquals(minimumDependencyAgeMs(undefined, spec), day);
    assertEquals(minimumDependencyAgeMs(0, spec), 0);
    assertEquals(minimumDependencyAgeMs("0", spec), 0);
    assertEquals(minimumDependencyAgeMs(120, spec), 2 * 60 * 60 * 1000);
    assertEquals(minimumDependencyAgeMs("P3D", spec), 3 * day);
    assertEquals(minimumDependencyAgeMs("PT72H", spec), 3 * day);
    assertEquals(minimumDependencyAgeMs("2026-01-01T00:00:00Z", spec, Date.parse("2026-01-02T00:00:00Z")), day);
    assertEquals(minimumDependencyAgeMs({ age: "P2D" }, spec), 2 * day);
    assertEquals(minimumDependencyAgeMs({ age: "P2D", exclude: [spec] }, spec), 0);
    assertEquals(minimumDependencyAgeMs("nonsense", spec), day);
});

Deno.test("npmReleases reads publish times", async () => {
    const fetchFn: Fetch = () => Promise.resolve(Response.json({ versions: { "1.0.0": {}, "1.1.0": {} }, time: { "1.0.0": "2026-01-01T00:00:00.000Z" } }));
    assertEquals(await npmReleases("x", fetchFn), [{ version: "1.0.0", published: Date.parse("2026-01-01T00:00:00.000Z") }, { version: "1.1.0" }]);
});
