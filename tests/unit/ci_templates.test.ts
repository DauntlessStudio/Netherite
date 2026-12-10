import { assertEquals, assertStringIncludes } from "@std/assert";
import * as path from "@std/path";
import { parse } from "@std/yaml";
import { writeWorkflows } from "../../src/cli/utils/ci.ts";
import { addTestsImport, setupTests, TESTS_IMPORT } from "../../src/cli/utils/tests.ts";
import { CI_FILES } from "../../src/templates/ci/workflows.ts";
import { TemplateFile } from "../../src/templates/index.ts";
import { readNbt } from "../../src/core/classes/ci/gametest/nbt.ts";
import { useTestOptions, withTempCwd } from "../helpers/options.ts";

// deno-lint-ignore no-explicit-any
type Yaml = any;
const readYaml = (file: string): Yaml => parse(Deno.readTextFileSync(file));

// Logger output is noise here.
const quiet = async <T>(fn: () => Promise<T>): Promise<T> => {
    const log = console.log;
    console.log = () => {};
    try {
        return await fn();
    } finally {
        console.log = log;
    }
};

Deno.test("netherite ci writes every workflow as valid YAML", async () => {
    useTestOptions();
    await withTempCwd(async (dir) => {
        const result = await quiet(() => writeWorkflows(["scripts", "validate", "gametest"]));
        assertEquals(result.written, Object.values(CI_FILES).sort());

        for (const file of result.written) readYaml(path.join(dir, file));

        const suite = readYaml(path.join(dir, CI_FILES.suite));
        assertEquals(Object.keys(suite.jobs), ["scripts", "validate", "gametest"]);
        assertEquals(suite.jobs.scripts.uses, "./.github/workflows/netherite-scripts.yml");
        assertEquals(suite.jobs.gametest.uses, "./.github/workflows/netherite-gametest.yml");
        // A push to a branch with an open pull request would otherwise run every check twice.
        assertEquals(suite.on.push.branches, ["main"]);

        const gametest = readYaml(path.join(dir, CI_FILES.gametest));
        // netherite-ci.yml runs it, so its own triggers would start a second run.
        assertEquals(Object.keys(gametest.on).sort(), ["workflow_call", "workflow_dispatch"]);
        assertEquals(gametest.jobs.gametest["runs-on"], "${{ inputs.runner || vars.NETHERITE_GAMETEST_RUNNER || 'ubuntu-latest' }}");
        assertEquals(gametest.jobs.gametest.env.MINECRAFT_EULA_ACCEPTED, "${{ vars.MINECRAFT_EULA_ACCEPTED }}");

        const setup = readYaml(path.join(dir, CI_FILES.setup));
        assertEquals(setup.runs.using, "composite");
    });
});

Deno.test("netherite ci writes only the chosen jobs and keeps existing files", async () => {
    useTestOptions();
    await withTempCwd(async (dir) => {
        await quiet(() => writeWorkflows(["gametest"]));
        assertEquals(Deno.readDirSync(path.join(dir, ".github/workflows")).toArray().map((entry) => entry.name).sort(), ["netherite-ci.yml", "netherite-gametest.yml"]);
        assertEquals(Object.keys(readYaml(path.join(dir, CI_FILES.suite)).jobs), ["gametest"]);

        Deno.writeTextFileSync(path.join(dir, CI_FILES.gametest), "custom");
        const result = await quiet(() => writeWorkflows(["gametest", "validate"]));
        assertEquals(result.written, [CI_FILES.validate]);
        assertEquals(result.skipped, [CI_FILES.setup, CI_FILES.suite, CI_FILES.gametest].sort());
        assertEquals(Deno.readTextFileSync(path.join(dir, CI_FILES.gametest)), "custom");
    });
});

Deno.test("netherite ci leaves out script jobs for skin packs", async () => {
    useTestOptions({ type: "skin-pack" });
    await withTempCwd(async () => {
        const result = await quiet(() => writeWorkflows(["scripts", "validate", "gametest"]));
        assertEquals(result.written, [CI_FILES.setup, CI_FILES.suite, CI_FILES.validate].sort());
    });
});

Deno.test("setup-tests templates write the suite, the floor structure and import module suites", async () => {
    useTestOptions();
    await withTempCwd(async (dir) => {
        Deno.mkdirSync(path.join(dir, "src/modules/Blocky/tests"), { recursive: true });
        Deno.writeTextFileSync(path.join(dir, "src/modules/Blocky/tests/index.ts"), "");

        const result = await TemplateFile.write("tests");
        assertEquals(result.written, [
            "src/behavior_pack/scripts/tests/README.md",
            "src/behavior_pack/scripts/tests/example.test.ts",
            "src/behavior_pack/scripts/tests/index.ts",
            "src/behavior_pack/scripts/tests/run.ts",
            "src/behavior_pack/structures/$NAMESPACE/tests/floor.mcstructure",
        ]);

        assertStringIncludes(Deno.readTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/run.ts")), `import "../../../modules/Blocky/tests/index.ts";`);
        assertStringIncludes(Deno.readTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/index.ts")), "if ($BETA)");
        const example = Deno.readTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/example.test.ts"));
        assertStringIncludes(example, "`$NAMESPACE:tests/${name}`");
        assertStringIncludes(example, `.structureName(structure("floor"))`);

        const structure = readNbt(Deno.readFileSync(path.join(dir, result.written.at(-1)!)));
        assertEquals(structure.root.has("structure"), true);
    });
});

Deno.test("addTestsImport adds the import once", () => {
    const main = `import * as mc from "@minecraft/server";\n`;
    const updated = addTestsImport(main)!;
    assertEquals(updated, `${TESTS_IMPORT}\n${main}`);
    assertEquals(addTestsImport(updated), undefined);
    assertEquals(addTestsImport(`import './tests/index.ts';`), undefined);
});

Deno.test("setupTests adds the import to main.ts and keeps test files that already exist", async () => {
    useTestOptions();
    await withTempCwd(async (dir) => {
        // The dependency is already there, so no npm lookup happens.
        const deno = { imports: { "@minecraft/server-gametest": "npm:@minecraft/server-gametest@1.0.0-beta.1.21.90-stable" } };
        Deno.writeTextFileSync(path.join(dir, "deno.json"), JSON.stringify(deno));
        Deno.mkdirSync(path.join(dir, "src/behavior_pack/scripts/tests"), { recursive: true });
        Deno.writeTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/run.ts"), "// mine");
        Deno.mkdirSync(path.join(dir, "src/behavior_pack/scripts"), { recursive: true });
        const mainPath = path.join(dir, "src/behavior_pack/scripts/main.ts");
        Deno.writeTextFileSync(mainPath, `import * as mc from "@minecraft/server";\n`);

        await quiet(() => setupTests());
        await quiet(() => setupTests());

        assertEquals(Deno.readTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/run.ts")), "// mine");
        assertStringIncludes(Deno.readTextFileSync(path.join(dir, "src/behavior_pack/scripts/tests/index.ts")), "if ($BETA)");
        assertEquals(Deno.readTextFileSync(mainPath), `${TESTS_IMPORT}\nimport * as mc from "@minecraft/server";\n`);
        assertEquals(JSON.parse(Deno.readTextFileSync(path.join(dir, "deno.json"))), deno);
    });
});

/** Runs the script the setup action passes to `deno eval`, in a project with the given deno.json. */
async function runVersionScript(deno: unknown): Promise<string> {
    let output = "";
    useTestOptions();
    await withTempCwd(async (dir) => {
        await quiet(() => writeWorkflows(["scripts"]));
        const resolve = readYaml(path.join(dir, CI_FILES.setup)).runs.steps.find((step: Yaml) => step.id === "resolve");
        const script = /deno eval '([\s\S]*?)' >/.exec(resolve.run)![1];
        Deno.writeTextFileSync(path.join(dir, "version.js"), script);
        Deno.writeTextFileSync(path.join(dir, "deno.json"), JSON.stringify(deno));

        const result = await new Deno.Command(Deno.execPath(), { args: ["run", "-A", "version.js"], cwd: dir }).output();
        assertEquals(result.code, 0, new TextDecoder().decode(result.stderr));
        output = new TextDecoder().decode(result.stdout);
    });
    return output;
}

Deno.test("the setup action reads the pinned Netherite version and respects a project's own minimumDependencyAge", async () => {
    // With minimumDependencyAge set, the script never asks JSR, so this runs offline.
    const output = await runVersionScript({ minimumDependencyAge: "P1D", imports: { "@coldiron/netherite": "jsr:@coldiron/netherite@^1.2.1" } });
    assertEquals(output, "version=1.2.1\n");
});
