import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import * as path from "@std/path";
import { doesPathExist, JSONCParse } from "../../src/core/utils/fileIO.ts";
import { TemplateFile } from "../../src/templates/index.ts";
import { addTestsImport } from "../../src/cli/utils/tests.ts";
import { prepareFixture, repoRoot } from "../helpers/fixture.ts";
import { useTestOptions } from "../helpers/options.ts";

const GAMETEST = "npm:@minecraft/server-gametest@1.0.0-beta.1.21.90-stable";

async function build(dir: string, flags: string[] = []): Promise<void> {
    const output = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "build_runner.ts"), ...flags],
        cwd: dir,
        stdout: "piped",
        stderr: "piped",
    }).output();

    if (!output.success) {
        const decoder = new TextDecoder();
        throw new Error(`Build failed\n${decoder.decode(output.stdout)}\n${decoder.decode(output.stderr)}`);
    }
}

/** The add-on fixture with the suite `netherite setup-tests` writes. */
async function fixtureWithTests(): Promise<string> {
    const dir = prepareFixture("addon", { "@minecraft/server-gametest": GAMETEST });
    const previous = Deno.cwd();

    try {
        Deno.chdir(dir);
        useTestOptions();
        await TemplateFile.write("tests");
    } finally {
        Deno.chdir(previous);
    }

    const main = path.join(dir, "src/behavior_pack/scripts/main.ts");
    Deno.writeTextFileSync(main, addTestsImport(Deno.readTextFileSync(main))!);
    Deno.writeTextFileSync(path.join(dir, "src/behavior_pack/beta.json"), `{"beta": $BETA}`);

    return dir;
}

Deno.test({
    name: "build: $BETA keeps the GameTest suite out of non-beta bundles",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = await fixtureWithTests();
        const bp = path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp");
        const readMain = () => Deno.readTextFileSync(path.join(bp, "scripts", "main.js"));
        const dependencies = () => JSONCParse(Deno.readTextFileSync(path.join(bp, "manifest.json"))).dependencies
            .map((dependency: { module_name?: string }) => dependency.module_name).filter(Boolean);

        try {
            await t.step("a normal build has no tests", async () => {
                await build(dir);
                const main = readMain();

                assert(!main.includes("server-gametest"), main);
                assert(!main.includes("example"), main);
                assertEquals(JSONCParse(Deno.readTextFileSync(path.join(bp, "beta.json"))), { beta: false });
                assertEquals(dependencies().includes("@minecraft/server-gametest"), false);
            });

            await t.step("a beta build registers the tests", async () => {
                await build(dir, ["--beta"]);
                const main = readMain();

                assertStringIncludes(main, `import("@minecraft/server-gametest")`);
                assertStringIncludes(main, `"example"`);
                // $NAMESPACE is resolved in main.js, so the structure id follows the namespace.
                assertStringIncludes(main, "`test_fixture:tests/${name}`");
                assertEquals(JSONCParse(Deno.readTextFileSync(path.join(bp, "beta.json"))), { beta: true });
                assertEquals(dependencies().includes("@minecraft/server-gametest"), true);
            });

            await t.step("the tests folder is not copied to the pack, but its structure is", () => {
                assertEquals(doesPathExist(path.join(bp, "scripts", "tests")), false);
                assert(doesPathExist(path.join(bp, "structures", "test_fixture", "tests", "floor.mcstructure")));
            });
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});
