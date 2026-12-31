import { assert, assertEquals, assertExists } from "@std/assert";
import * as path from "@std/path";
import { doesPathExist, JSONCParse } from "../../src/core/utils/fileIO.ts";
import { prepareFixture, repoRoot } from "../helpers/fixture.ts";

/** Builds the fixture in `dir` and returns the combined stdout and stderr. */
async function runBuild(dir: string, flags: string[] = []): Promise<{ success: boolean; code: number; log: string }> {
    const output = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "build_runner.ts"), ...flags],
        cwd: dir,
        stdout: "piped",
        stderr: "piped",
    }).output();

    const decoder = new TextDecoder();
    return { success: output.success, code: output.code, log: `${decoder.decode(output.stdout)}\n${decoder.decode(output.stderr)}` };
}

async function buildFixture(dir: string, flags: string[] = []): Promise<string> {
    const { success, code, log } = await runBuild(dir, flags);
    if (!success) throw new Error(`Build failed (code ${code})\n${log}`);
    return log;
}

function readJson(file: string) {
    return JSONCParse(Deno.readTextFileSync(file));
}

function listFiles(dir: string): string[] {
    const files: string[] = [];
    for (const entry of Deno.readDirSync(dir)) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory) files.push(...listFiles(full));
        else files.push(full);
    }
    return files;
}

Deno.test({
    name: "build: add-on fixture produces the expected dist output",
    // The build spawns the module daemon and esbuild, which outlive individual ops.
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("addon");

        try {
            await buildFixture(dir);

            const bp = path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp");
            const rp = path.join(dir, "dist", "Content", "resource_packs", "fixture_rp");

            await t.step("module output is written with keywords replaced", () => {
                const item = readJson(path.join(bp, "items", "mod_item.json"));
                assertEquals(item.format_version, "1.21.90");
                assertEquals(item["minecraft:item"].description.identifier, "test_fixture:mod_item");
            });

            await t.step("static files are copied with keywords replaced", () => {
                const item = readJson(path.join(bp, "items", "static_item.json"));
                assertEquals(item["minecraft:item"].description.identifier, "test_fixture:static_item");
            });

            await t.step("composites merge module and project data, project wins", () => {
                const textures = readJson(path.join(rp, "textures", "item_texture.json"));
                assertEquals(textures.resource_pack_name, "test_fixture");
                assertEquals(textures.texture_data.mod_item, { textures: "textures/items/mod_item" });
                assertEquals(textures.texture_data.shared_item, { textures: "textures/items/from_project" });
            });

            await t.step("scripts are bundled and no .ts sources leak into the pack", () => {
                assertExists(Deno.statSync(path.join(bp, "scripts", "main.js")));
                const leaked = listFiles(bp).filter((file) => file.endsWith(".ts"));
                assertEquals(leaked, []);
            });

            await t.step("language files are generated", () => {
                const lang = Deno.readTextFileSync(path.join(rp, "texts", "en_US.lang"));
                assert(lang.includes("pack.name=Fixture Addon"));
                assertExists(Deno.statSync(path.join(rp, "texts", "languages.json")));
            });

            await t.step("project lang entries win over mod files and no key is written twice", () => {
                const lines = Deno.readTextFileSync(path.join(rp, "texts", "en_US.lang")).split("\n");
                assertEquals(lines.filter((line) => line.startsWith("pack.description=")), ["pack.description=Netherite test fixture"]);
                assertEquals(lines.filter((line) => line.startsWith("item.test_fixture:static_item=")), ["item.test_fixture:static_item=Static Item"]);
                assert(lines.includes("item.test_fixture:mod_item=Mod Item"), lines.join("\n"));
            });

            await t.step("a project list replaces the mod file's", () => {
                const sounds = readJson(path.join(rp, "sounds", "sound_definitions.json")).sound_definitions;
                assertEquals(sounds["test_fixture.shared"], { category: "ui", sounds: ["sounds/from_project"] });
            });

            await t.step("flipbook textures merge mod and project entries, project wins", () => {
                assertEquals(readJson(path.join(rp, "textures", "flipbook_textures.json")), [
                    { flipbook_texture: "textures/blocks/mod_lamp", atlas_tile: "test_fixture_lamp" },
                    { flipbook_texture: "textures/blocks/from_project", atlas_tile: "test_fixture_shared" },
                ]);
            });

            await t.step("manifests are generated and linked", () => {
                const bpManifest = readJson(path.join(bp, "manifest.json"));
                const rpManifest = readJson(path.join(rp, "manifest.json"));

                assertEquals(bpManifest.header.min_engine_version, [1, 21, 90]);
                assertEquals(bpManifest.header.pack_scope, "world");
                assert(bpManifest.dependencies.some((d: { uuid?: string }) => d.uuid === rpManifest.header.uuid));
                assert(rpManifest.dependencies.some((d: { uuid?: string }) => d.uuid === bpManifest.header.uuid));

                const server = bpManifest.dependencies.find((d: { module_name?: string }) => d.module_name === "@minecraft/server");
                assertEquals(server?.version, "2.0.0");
            });

            await t.step("particles are written with a namespaced identifier", () => {
                const particle = readJson(path.join(rp, "particles", "effects", "sparkle.particle.json"));
                assertEquals(particle.format_version, "1.10.0");
                assertEquals(particle.particle_effect.description.identifier, "test_fixture:sparkle");
                assertEquals(particle.particle_effect.components["minecraft:emitter_rate_instant"], { num_particles: 10 });
            });

            await t.step("entity materials merge module and project definitions, project wins", () => {
                const materials = readJson(path.join(rp, "materials", "entity.material")).materials;
                assertEquals(materials.version, "1.0.0");
                assertEquals(materials["fixture_glow:entity_alphatest"], { "+defines": ["USE_EMISSIVE"] });
                assertEquals(materials["project_material:entity"], {});
                assertEquals(materials.shared_material, { "+defines": ["ALPHA_TEST"] });
                assertEquals(materials["shared_material:entity_alphatest"], undefined);
                assertEquals(materials["test_fixture_keyword_material:entity_alphatest"], { "+defines": ["ALPHA_TEST"] });
            });

            await t.step("entity materials have no duplicate keys after keyword replacement", () => {
                // Parsing keeps only the last of two equal keys, so count them in the raw text.
                const text = Deno.readTextFileSync(path.join(rp, "materials", "entity.material"));
                assertEquals(text.match(/"test_fixture_keyword_material:entity_alphatest"/g)?.length, 1, text);
            });

            await t.step("the crafting item catalog merges groups and drops duplicate items", () => {
                const catalog = readJson(path.join(bp, "item_catalog", "crafting_item_catalog.json"));
                assertEquals(catalog.format_version, "1.21.90");

                const categories = catalog["minecraft:crafting_items_catalog"].categories;
                assertEquals(categories.map((c: { category_name: string }) => c.category_name), ["equipment", "nature"]);
                assertEquals(categories[0].groups, [{
                    group_identifier: { name: "test_fixture:itemGroup.name.tools", icon: "test_fixture:static_item" },
                    items: ["test_fixture:mod_item", "test_fixture:static_item", "test_fixture:project_item"],
                }]);
                assertEquals(categories[1].groups, [{ items: ["test_fixture:mod_plant"] }]);
            });

            await t.step("UUIDs are deterministic for the same config", async () => {
                const first = readJson(path.join(bp, "manifest.json")).header.uuid;
                await buildFixture(dir);
                assertEquals(readJson(path.join(bp, "manifest.json")).header.uuid, first);
            });
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "build: production builds leave out source maps and development-only code",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("addon");
        const bp = path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp");
        const mainJs = () => Deno.readTextFileSync(path.join(bp, "scripts", "main.js"));

        try {
            await t.step("development builds keep source maps, $DEVELOPMENT code and development mod output", async () => {
                await buildFixture(dir);

                assertExists(Deno.statSync(path.join(bp, "items", "dev_mod_item.json")));
                assert(mainJs().includes("sourceMappingURL"), "development main.js should have an inline source map");
                assert(mainJs().includes("DEVELOPMENT_ONLY_MARKER"));
            });

            await t.step("production builds leave out source maps, $DEVELOPMENT code and development mod output", async () => {
                await buildFixture(dir, ["--production"]);

                assertEquals(doesPathExist(path.join(bp, "items", "dev_mod_item.json")), false);
                assertExists(Deno.statSync(path.join(bp, "items", "static_item.json")));
                assertEquals(mainJs().includes("sourceMappingURL"), false);
                assertEquals(mainJs().includes("DEVELOPMENT_ONLY_MARKER"), false);
                assert(mainJs().includes("Loaded fixture"));
            });
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

const BETA_IMPORTS = {
    "@minecraft/server-gametest": "npm:@minecraft/server-gametest@1.0.0-beta.1.21.90-stable",
    "@minecraft/math": "npm:@minecraft/math@^2.2.0",
};

type Dependency = { uuid?: string; module_name?: string; version: string | number[] };

function bpManifestPath(dir: string): string {
    return path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp", "manifest.json");
}

function rpManifestPath(dir: string): string {
    return path.join(dir, "dist", "Content", "resource_packs", "fixture_rp", "manifest.json");
}

Deno.test({
    name: "build: beta script modules are skipped without --beta and included with it",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("addon", BETA_IMPORTS);

        try {
            await t.step("without --beta the module is skipped with a warning", async () => {
                const log = await buildFixture(dir);
                const deps: Dependency[] = readJson(bpManifestPath(dir)).dependencies;

                assertEquals(deps.some((d) => d.module_name === "@minecraft/server-gametest"), false);
                assert(log.includes("Skipped beta script modules"), log);
                assert(log.includes("@minecraft/server-gametest@1.0.0-beta"), log);
            });

            await t.step("with --beta the module is included", async () => {
                const log = await buildFixture(dir, ["--beta"]);
                const deps: Dependency[] = readJson(bpManifestPath(dir)).dependencies;

                assertEquals(deps.find((d) => d.module_name === "@minecraft/server-gametest")?.version, "1.0.0-beta");
                assertEquals(log.includes("Skipped beta script modules"), false);
            });

            await t.step("non-native @minecraft libraries are never dependencies", () => {
                const deps: Dependency[] = readJson(bpManifestPath(dir)).dependencies;
                assertEquals(deps.some((d) => d.module_name === "@minecraft/math"), false);
            });
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "build: project-provided manifests replace generated ones",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("addon");

        try {
            // A mod file builds the BP manifest from the default via the read-only context.
            Deno.writeTextFileSync(path.join(dir, "src", "behavior_pack", "manifest.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

netherite.MinecraftServerManifest.fromDefault({
    header: { description: "built by " + netherite.Context.options.namespace },
    dependencies: [{ module_name: "@minecraft/server-net", version: "1.0.0-beta" }],
});
`);

            // A static manifest.json replaces the RP manifest outright.
            const staticManifest = {
                format_version: 2,
                header: { name: "static", uuid: "22222222-2222-4222-8222-222222222222", version: [9, 9, 9], min_engine_version: [1, 21, 90] },
                modules: [{ type: "resources", uuid: "33333333-3333-4333-8333-333333333333", version: [9, 9, 9] }],
            };
            Deno.writeTextFileSync(path.join(dir, "src", "resource_pack", "manifest.json"), JSON.stringify(staticManifest));

            await buildFixture(dir);

            await t.step("a *.mod.ts manifest replaces the generated BP manifest", () => {
                const manifest = readJson(bpManifestPath(dir));

                assertEquals(manifest.header.description, "built by test_fixture");
                assertEquals(manifest.header.min_engine_version, [1, 21, 90]);

                const deps: Dependency[] = manifest.dependencies;
                assert(deps.some((d) => d.module_name === "@minecraft/server"), "default dependencies are kept");
                assert(deps.some((d) => d.module_name === "@minecraft/server-net"), "added dependency is appended");
            });

            await t.step("a src/ manifest.json replaces the generated RP manifest", () => {
                assertEquals(readJson(rpManifestPath(dir)), staticManifest);
            });
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "build: a four-part format_version in netherite.config.ts fails with a fix suggestion",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareFixture("addon");

        try {
            // Projects created before `netherite init` dropped the fourth part have Mojang's release version here.
            const configPath = path.join(dir, "netherite.config.ts");
            Deno.writeTextFileSync(configPath, Deno.readTextFileSync(configPath).replace(`"1.21.90"`, `"1.26.60.5"`));

            const { success, log } = await runBuild(dir, ["--spinner"]);
            assertEquals(success, false);
            assert(log.includes(`netherite.config.ts: Invalid format_version "1.26.60.5"`), log);
            assert(log.includes(`"1.26.60"`), log);
            assertEquals(doesPathExist(bpManifestPath(dir)), false);
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "build: an invalid format_version prints its error instead of failing silently",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareFixture("addon");

        try {
            const configPath = path.join(dir, "netherite.config.ts");
            Deno.writeTextFileSync(configPath, Deno.readTextFileSync(configPath).replace(`"1.21.90"`, `"1.21"`));

            // --spinner builds the way the CLI does. While the spinner runs, Logger holds messages, which is how
            // this error used to be lost.
            const { success, log } = await runBuild(dir, ["--spinner"]);
            assertEquals(success, false);
            assert(log.includes("Build Failed"), log);
            assert(log.includes(`Invalid format_version "1.21"`), log);
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});
Deno.test({
    name: "build: mod output that would be written outside its pack is rejected",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareFixture("addon");
        const modDir = path.join(dir, "src", "behavior_pack");

        try {
            // `../` in an identifier: the item endpoint is `BP/items/<shortname>.json`, five levels below the project.
            Deno.writeTextFileSync(path.join(modDir, "escape_identifier.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerItem({
    format_version: "$FORMATVERSION",
    "minecraft:item": { description: { identifier: "x:../../../../../escape_identifier" }, components: {} },
});
`);

            // A subclass that returns its own endpoints. The valid output in the same file must not be written either.
            Deno.writeTextFileSync(path.join(modDir, "escape_custom.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

class Custom extends netherite.MinecraftServerItem {
    constructor(private readonly endpoint: string) {
        super({ format_version: "$FORMATVERSION", "minecraft:item": { description: { identifier: "custom" }, components: {} } });
    }

    protected override generate() {
        return { endpoint: this.endpoint, response: { name: "custom", data: this.encode() } };
    }
}

new Custom("BP/items/custom_ok.json");
new Custom("BP/../../../../escape_custom.json");
`);

            Deno.writeTextFileSync(path.join(modDir, "escape_absolute.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

class Absolute extends netherite.MinecraftServerItem {
    protected override generate() {
        return { endpoint: Deno.cwd() + "/escape_absolute.json", response: { name: "absolute", data: this.encode() } };
    }
}

new Absolute({ format_version: "$FORMATVERSION", "minecraft:item": { description: { identifier: "absolute" }, components: {} } });
`);

            // The language list becomes \`<lang>.lang\` file names.
            Deno.writeTextFileSync(path.join(modDir, "escape_lang.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

class Lang extends netherite.MinecraftClientLanguage {
    protected override generate() {
        return { endpoint: "language", response: { name: JSON.stringify(["../../../../../escape_lang"]), data: this.encode() } };
    }
}

new Lang({ "escape.key": "value" });
`);

            // Generic files whose path is changed after the API checked it.
            Deno.writeTextFileSync(path.join(modDir, "escape_generic_json.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

const file = new netherite.MinecraftGenericJSON("BP/ok.json", {});
(file as unknown as { path: string }).path = "BP/../../../../escape_generic.json";
`);
            Deno.writeTextFileSync(path.join(modDir, "escape_generic_text.mod.ts"), `
import * as netherite from "@coldiron/netherite/api";

const file = new netherite.MinecraftGenericText("RP/ok.txt", "x");
(file as unknown as { path: string }).path = "RP/$NAMESPACE/../../../../../escape_generic.txt";
`);

            const log = await buildFixture(dir);

            const escaped = [...listFiles(dir), ...Deno.readDirSync(path.dirname(dir)).map((entry) => entry.name)]
                .filter((file) => path.basename(file).startsWith("escape_") && !file.endsWith(".mod.ts"));
            assertEquals(escaped, []);

            for (const modFile of ["escape_identifier", "escape_custom", "escape_absolute", "escape_lang", "escape_generic_json", "escape_generic_text"]) {
                assert(log.includes(`Rejected the output of "${path.join(modDir, `${modFile}.mod.ts`)}"`), `${modFile}\n${log}`);
            }

            const bp = path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp");
            assertEquals(doesPathExist(path.join(bp, "items", "custom_ok.json")), false);
            // Other mod files still build.
            assertExists(readJson(path.join(bp, "items", "mod_item.json")));
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "build: a namespace that forms a path is rejected",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareFixture("addon");

        try {
            const configPath = path.join(dir, "netherite.config.ts");
            Deno.writeTextFileSync(configPath, Deno.readTextFileSync(configPath).replace(`"test_fixture"`, `"test_../../.."`));

            const { success, log } = await runBuild(dir, ["--spinner"]);
            assertEquals(success, false);
            assert(log.includes(`netherite.config.ts: Invalid namespace "test_../../.."`), log);
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});
