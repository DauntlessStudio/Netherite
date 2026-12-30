/**
 * The `tests/fixtures/types` project has one `*.mod.ts` file per `Minecraft*` class, written against the API types
 * as users would. This test type-checks them (the module daemon runs mod files with `deno run`, which doesn't), then
 * builds the project and checks that every file they write reaches `dist`.
 *
 * `@ts-expect-error` lines in the fixture mark properties the API no longer accepts; type-checking fails if one of
 * them starts being accepted again.
 */
import { assert, assertEquals } from "@std/assert";
import * as path from "@std/path";
import { JSONCParse } from "../../src/core/utils/fileIO.ts";
import { prepareFixture, repoRoot } from "../helpers/fixture.ts";

const decoder = new TextDecoder();

function listFiles(dir: string): string[] {
    const files: string[] = [];
    for (const entry of Deno.readDirSync(dir)) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory) files.push(...listFiles(full));
        else files.push(full);
    }
    return files;
}

async function run(dir: string, args: string[]): Promise<{ success: boolean; log: string }> {
    const output = await new Deno.Command(Deno.execPath(), { args, cwd: dir, stdout: "piped", stderr: "piped" }).output();
    return { success: output.success, log: `${decoder.decode(output.stdout)}\n${decoder.decode(output.stderr)}` };
}

const expected = {
    bp: [
        "blocks/types/dummy.json",
        "blocks/types/full_block.json",
        "blocks/types/loose_block.json",
        "entities/types/dummy.json",
        "entities/types/full_entity.json",
        "entities/types/loose_entity.json",
        "items/attach.json",
        "items/full_block.json",
        "items/helmet.json",
        "items/types/component_item.json",
        "items/types/dummy.json",
        "items/types/full_item.json",
        "items/types/loose_item.json",
        "loot_tables/test/types/types/full_loot.json",
        "recipes/types/brewing.json",
        "recipes/types/brewing_container.json",
        "recipes/types/furnace.json",
        "recipes/types/shaped.json",
        "recipes/types/shapeless.json",
        "recipes/types/smithing_transform.json",
        "recipes/types/smithing_trim.json",
        "spawn_rules/types/full_spawn_rules.json",
        "spawn_rules/types/loose_spawn_rules.json",
        "trading/test/types/types/full_trades.json",
    ],
    rp: [
        "animation_controllers/types/full_controller.ac.json",
        "animation_controllers/types/loose_controller.ac.json",
        "animation_controllers/types/sword.ac.json",
        "animations/types/full_animation.anim.json",
        "animations/types/loose_animation.anim.json",
        "animations/types/sword.anim.json",
        "attachables/sword.json",
        "attachables/types/full_attachable.json",
        "attachables/types/loose_attachable.json",
        "attachables/types/steel_helmet.json",
        "blocks.json",
        "entity/types/dummy.entity.json",
        "entity/types/egg_texture.entity.json",
        "entity/types/full_entity.entity.json",
        "models/entity/player/armor.geo.json",
        "models/entity/player/sword.geo.json",
        "models/types/cube.geo.json",
        "models/types/full_geo.geo.json",
        "models/types/legacy_geo.geo.json",
        "models/types/loose_geo.geo.json",
        "render_controllers/types/dummy.rc.json",
        "render_controllers/types/empty_rc.rc.json",
        "render_controllers/types/full_rc.rc.json",
        "sounds.json",
        "sounds/sound_definitions.json",
        "textures/item_texture.json",
        "textures/terrain_texture.json",
    ],
};

Deno.test({
    name: "types: mod files written against the API types type-check and build",
    // The build spawns the module daemon and esbuild, which outlive individual ops.
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("types");

        try {
            await t.step("every mod file type-checks", async () => {
                const mods = listFiles(path.join(dir, "src")).filter((file) => file.endsWith(".mod.ts"));
                assert(mods.length > 0);
                const { success, log } = await run(dir, ["check", ...mods]);
                assert(success, log);
            });

            await t.step("the project builds and every mod output is written", async () => {
                const { success, log } = await run(dir, [
                    "run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "build_runner.ts"),
                ]);
                assert(success, log);

                const packs = { bp: "behavior_packs/types_bp", rp: "resource_packs/types_rp" };
                for (const [pack, files] of Object.entries(expected)) {
                    for (const file of files) {
                        const full = path.join(dir, "dist", "Content", packs[pack as keyof typeof packs], file);
                        JSONCParse(Deno.readTextFileSync(full));
                    }
                }
            });

            await t.step("float entity properties keep their decimal point", () => {
                const entity = Deno.readTextFileSync(path.join(dir, "dist", "Content", "behavior_packs", "types_bp", "entities", "types", "full_entity.json"));
                assert(entity.includes('"default": 1.0'), "float property default should be written as 1.0");
                const json = JSONCParse(entity);
                assertEquals(json["minecraft:entity"].description.properties["test_types:size"].range, [0.5, 2.0]);
            });

            await t.step("spawn rules get defaults and modify() appends conditions", () => {
                const file = path.join(dir, "dist", "Content", "behavior_packs", "types_bp", "spawn_rules", "types", "loose_spawn_rules.json");
                assertEquals(JSONCParse(Deno.readTextFileSync(file)), {
                    format_version: "1.8.0",
                    "minecraft:spawn_rules": {
                        description: { identifier: "test_types:loose_spawn_rules", population_control: "animal" },
                        conditions: [{ "minecraft:spawns_on_surface": {} }, { "minecraft:spawns_underground": {} }],
                    },
                });
            });
        } finally {
            Deno.removeSync(dir, { recursive: true });
        }
    },
});
