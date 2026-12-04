import { assertEquals } from "@std/assert";
import * as path from "@std/path";
// Import through the classes index: importing composite.ts directly first trips a circular-import ordering issue.
import { CompositeJSON, Config } from "../../src/core/classes/index.ts";
import { useTestOptions, withTempCwd } from "../helpers/options.ts";

type Texture = { resource_pack_name?: string; texture_data: Record<string, { textures: string }> };

function readOutput(composite: CompositeJSON<Texture>): Texture {
    return JSON.parse(Deno.readTextFileSync(composite.OutPath));
}

Deno.test("CompositeJSON merges virtual data from multiple modules", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.ingestData({ texture_data: { a: { textures: "textures/a" } } });
        composite.ingestData({ texture_data: { b: { textures: "textures/b" } } });
        composite.build();

        assertEquals(readOutput(composite).texture_data, {
            a: { textures: "textures/a" },
            b: { textures: "textures/b" },
        });
    });
});

Deno.test("CompositeJSON lets project files override module (virtual) data", async () => {
    useTestOptions();

    await withTempCwd((dir) => {
        const texturesDir = path.join(dir, "src", "resource_pack", "textures");
        Deno.mkdirSync(texturesDir, { recursive: true });
        Deno.writeTextFileSync(path.join(texturesDir, "test_texture.json"), `{
    // source files may contain comments
    "texture_data": { "shared": { "textures": "textures/from_file" } }
}`);

        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        // Module output is ingested before static files in Project.build.
        composite.ingestData({ texture_data: { shared: { textures: "textures/from_mod" }, mod_only: { textures: "textures/mod" } } });
        composite.ingestDir(texturesDir);
        composite.build();

        assertEquals(readOutput(composite).texture_data, {
            shared: { textures: "textures/from_file" },
            mod_only: { textures: "textures/mod" },
        });
    });
});

Deno.test("CompositeJSON ignores files that don't match its glob", async () => {
    useTestOptions();

    await withTempCwd((dir) => {
        const texturesDir = path.join(dir, "textures");
        Deno.mkdirSync(texturesDir, { recursive: true });
        Deno.writeTextFileSync(path.join(texturesDir, "other.json"), "{}");

        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.ingestDir(texturesDir);
        composite.build();

        assertEquals(Array.from(Deno.readDirSync(dir)).some((e) => e.name === "dist"), false);
    });
});

Deno.test("CompositeJSON applies keyword replacement on output", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.ingestData({ resource_pack_name: "$NAMESPACE", texture_data: {} });
        composite.build();

        assertEquals(readOutput(composite).resource_pack_name, Config.Options.namespace);
        assertEquals(composite.OutPath.startsWith(Config.Paths.rp.root), true);
    });
});
