import { assert, assertEquals, assertExists } from "@std/assert";
import * as path from "@std/path";
import { copyDirSync, JSONCParse } from "../../src/core/utils/fileIO.ts";

const repoRoot = path.resolve(path.dirname(path.fromFileUrl(import.meta.url)), "..", "..");
const fixturesDir = path.join(repoRoot, "tests", "fixtures");

/**
 * Copies a fixture into a temporary directory and gives it a `deno.json` that resolves
 * `@coldiron/netherite/api` to this repository, plus the repo's own imports so its bare specifiers resolve.
 */
function prepareFixture(name: string, extraImports: Record<string, string> = {}): string {
    const dir = Deno.makeTempDirSync({ prefix: `netherite_${name}_` });
    copyDirSync(path.join(fixturesDir, name), dir);

    const repoConfig = JSONCParse(Deno.readTextFileSync(path.join(repoRoot, "deno.json")));
    const denoJson = {
        imports: {
            ...repoConfig.imports,
            "@coldiron/netherite/api": path.toFileUrl(path.join(repoRoot, "src", "api", "api.ts")).href,
            "@minecraft/server": "npm:@minecraft/server@2.0.0",
            "@minecraft/server-ui": "npm:@minecraft/server-ui@2.0.0",
            ...extraImports,
        },
        exclude: ["dist"],
    };

    Deno.writeTextFileSync(path.join(dir, "deno.json"), JSON.stringify(denoJson, null, "\t"));
    return dir;
}

async function buildFixture(dir: string): Promise<void> {
    const output = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "build_runner.ts")],
        cwd: dir,
        stdout: "piped",
        stderr: "piped",
    }).output();

    if (!output.success) {
        const decoder = new TextDecoder();
        throw new Error(`Build failed (code ${output.code})\n${decoder.decode(output.stdout)}\n${decoder.decode(output.stderr)}`);
    }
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
