import { assertEquals, assertThrows } from "@std/assert";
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

Deno.test("CompositeJSON replaces a mod file's contributions and drops them when it stops contributing", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.replaceData("a.mod.ts", [{ texture_data: { old: { textures: "textures/old" } } }]);
        composite.replaceData("b.mod.ts", [{ texture_data: { b: { textures: "textures/b" } } }]);
        composite.build();

        // Rerun of a.mod.ts with a renamed entry: the old one is gone, not stacked
        assertEquals(composite.replaceData("a.mod.ts", [{ texture_data: { renamed: { textures: "textures/new" } } }]), true);
        composite.build();
        assertEquals(readOutput(composite).texture_data, {
            renamed: { textures: "textures/new" },
            b: { textures: "textures/b" },
        });

        assertEquals(composite.replaceData("b.mod.ts", []), true);
        assertEquals(composite.replaceData("never.mod.ts", []), false);
        composite.build();
        assertEquals(readOutput(composite).texture_data, { renamed: { textures: "textures/new" } });
    });
});

Deno.test("CompositeJSON removes its output when the last contributor is gone", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.replaceData("a.mod.ts", [{ texture_data: {} }]);
        composite.build();
        Deno.statSync(composite.OutPath);

        composite.replaceData("a.mod.ts", []);
        composite.build();
        assertThrows(() => Deno.statSync(composite.OutPath), Deno.errors.NotFound);
    });
});

Deno.test("CompositeJSON keeps project files over mod data added later", async () => {
    useTestOptions();

    await withTempCwd((dir) => {
        const texturesDir = path.join(dir, "src", "resource_pack", "textures");
        Deno.mkdirSync(texturesDir, { recursive: true });
        Deno.writeTextFileSync(path.join(texturesDir, "test_texture.json"), `{ "texture_data": { "shared": { "textures": "textures/from_file" } } }`);

        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");
        composite.ingestDir(texturesDir);
        // A mod file added while watching is inserted after the project file
        composite.replaceData("new.mod.ts", [{ texture_data: { shared: { textures: "textures/from_mod" } } }]);
        composite.build();

        assertEquals(readOutput(composite).texture_data, { shared: { textures: "textures/from_file" } });
    });
});


type Sounds = { format_version: number[]; sounds: Record<string, { pitch?: number[]; volume?: number }> };

/** Writes a composite source under the cwd and returns its directory. */
function writeSource(dir: string, name: string, contents: object): string {
    const target = path.join(Deno.cwd(), dir);
    Deno.mkdirSync(target, { recursive: true });
    Deno.writeTextFileSync(path.join(target, name), JSON.stringify(contents));
    return target;
}

Deno.test("CompositeJSON replaces lists instead of concatenating them", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const composite = new CompositeJSON<Sounds>("**/test_sounds.json", "RP/test_sounds.json");
        composite.replaceData("a.mod.ts", [{ format_version: [1, 1, 0], sounds: { "$NAMESPACE.a": { pitch: [0.5, 1], volume: 1 } } }]);
        composite.ingestDir(writeSource("src/resource_pack", "test_sounds.json", { format_version: [1, 1, 0], sounds: { "test_proj.a": { pitch: [0.8, 1.2] } } }));
        composite.build();

        assertEquals(JSON.parse(Deno.readTextFileSync(composite.OutPath)), {
            format_version: [1, 1, 0],
            sounds: { "test_proj.a": { pitch: [0.8, 1.2], volume: 1 } },
        });
    });
});

Deno.test("CompositeJSON orders sources by priority, whatever order they were added in", async () => {
    useTestOptions();

    await withTempCwd(() => {
        const entries = (from: string, ...keys: string[]): Texture => ({ texture_data: Object.fromEntries(keys.map((key) => [key, { textures: from }])) });
        const composite = new CompositeJSON<Texture>("**/textures/test_texture.json", "RP/textures/test_texture.json");

        // Highest priority first, the reverse of the merge order
        composite.ingestDir(writeSource("src/resource_pack/textures", "test_texture.json", entries("project", "a")));
        composite.ingestDir(writeSource("src/modules/blocky/RP/textures", "test_texture.json", entries("module", "a", "b")));
        composite.replaceData(path.join(Deno.cwd(), "src/behavior_pack/a.mod.ts"), [entries("project mod", "a", "b", "c")]);
        composite.replaceData(path.join(Deno.cwd(), "src/modules/blocky/a.mod.ts"), [entries("module mod", "a", "b", "c", "d")]);
        composite.build();

        assertEquals(readOutput(composite).texture_data, {
            a: { textures: "project" },
            b: { textures: "module" },
            c: { textures: "project mod" },
            d: { textures: "module mod" },
        });
    });
});
