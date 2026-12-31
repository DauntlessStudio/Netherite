import { assertEquals } from "@std/assert";
import { mergeCraftingItemCatalogs, mergeFlipbookTextures, mergeMaterials, mergeSkins } from "../../src/core/utils/composite_merge.ts";
import type { ServerCraftingItemCatalog } from "../../src/api/types/index.ts";

function catalog(categories: ServerCraftingItemCatalog["minecraft:crafting_items_catalog"]["categories"], format_version = "1.21.60"): ServerCraftingItemCatalog {
    return { format_version, "minecraft:crafting_items_catalog": { categories } };
}

Deno.test("mergeCraftingItemCatalogs merges categories by name", () => {
    const merged = mergeCraftingItemCatalogs(
        catalog([{ category_name: "items", groups: [{ items: ["a:one"] }] }]),
        catalog([
            { category_name: "items", groups: [{ items: ["a:two"] }] },
            { category_name: "nature", groups: [{ items: ["a:tree"] }] },
        ]),
    );

    const categories = merged["minecraft:crafting_items_catalog"].categories;
    assertEquals(categories.map((c) => c.category_name), ["items", "nature"]);
    assertEquals(categories[0].groups, [{ items: ["a:one", "a:two"] }]);
});

Deno.test("mergeCraftingItemCatalogs merges groups by identifier name and de-duplicates items", () => {
    const merged = mergeCraftingItemCatalogs(
        catalog([{
            category_name: "equipment",
            groups: [{ group_identifier: { name: "a:swords", icon: "a:old" }, items: ["a:sword", { name: "a:sword_2" }] }],
        }]),
        catalog([{
            category_name: "equipment",
            groups: [
                { group_identifier: { name: "a:swords", icon: "a:new" }, items: ["a:sword_2", "a:sword_3"] },
                { group_identifier: { name: "a:axes" }, items: ["a:axe"] },
            ],
        }]),
    );

    assertEquals(merged["minecraft:crafting_items_catalog"].categories[0].groups, [
        { group_identifier: { name: "a:swords", icon: "a:new" }, items: ["a:sword", { name: "a:sword_2" }, "a:sword_3"] },
        { group_identifier: { name: "a:axes" }, items: ["a:axe"] },
    ]);
});

Deno.test("mergeCraftingItemCatalogs lets the later source win scalar fields", () => {
    const merged = mergeCraftingItemCatalogs(
        catalog([{ category_name: "items", groups: [] }], "1.21.60"),
        catalog([{ category_name: "items", groups: [] }], "1.21.90"),
    );
    assertEquals(merged.format_version, "1.21.90");
});

Deno.test("mergeCraftingItemCatalogs does not mutate its inputs", () => {
    const target = catalog([{ category_name: "items", groups: [{ group_identifier: { name: "a:g" }, items: ["a:one"] }] }]);
    const snapshot = structuredClone(target);

    mergeCraftingItemCatalogs(target, catalog([{ category_name: "items", groups: [{ group_identifier: { name: "a:g" }, items: ["a:two"] }] }]));
    assertEquals(target, snapshot);
});

Deno.test("mergeMaterials replaces a material defined twice instead of concatenating its defines", () => {
    const merged = mergeMaterials(
        { materials: { version: "1.0.0", shared: { "+defines": ["FANCY"] }, module_only: {} } },
        { materials: { version: "1.0.0", shared: { "+defines": ["ALPHA_TEST"] }, "project:entity": {} } },
    );

    assertEquals(merged.materials, {
        version: "1.0.0",
        shared: { "+defines": ["ALPHA_TEST"] },
        module_only: {},
        "project:entity": {},
    });
});

Deno.test("mergeMaterials matches materials by name, ignoring the :parent suffix", () => {
    const merged = mergeMaterials(
        { materials: { version: "1.0.0", "glow:entity_alphatest": { "+defines": ["FANCY"] }, "other:entity": {} } },
        { materials: { version: "1.0.0", glow: { "+defines": ["ALPHA_TEST"] }, "other:entity_alphatest": { "+states": ["Blending"] } } },
    );

    assertEquals(merged.materials, {
        version: "1.0.0",
        glow: { "+defines": ["ALPHA_TEST"] },
        "other:entity_alphatest": { "+states": ["Blending"] },
    });
});

Deno.test("mergeSkins keeps every skin and replaces one defined twice", () => {
    const skin = (localization_name: string, texture: string) => ({ localization_name, texture, geometry: "geometry.humanoid.custom", type: "free" as const });

    const merged = mergeSkins(
        { serialize_name: "module", localization_name: "module", skins: [skin("shared", "module.png"), skin("module_only", "m.png")] },
        { serialize_name: "project", localization_name: "project", skins: [skin("shared", "project.png")] },
    );

    assertEquals(merged, {
        serialize_name: "project",
        localization_name: "project",
        skins: [skin("module_only", "m.png"), skin("shared", "project.png")],
    });
});

Deno.test("mergeFlipbookTextures replaces entries for the same texture and keeps the rest", () => {
    const merged = mergeFlipbookTextures(
        [
            { flipbook_texture: "module/lamp", atlas_tile: "lamp", frames: [0, 1, 2] },
            { flipbook_texture: "module/lava_1", atlas_tile: "lava", atlas_tile_variant: 1 },
        ],
        [
            { flipbook_texture: "project/lamp", atlas_tile: "lamp", frames: [3] },
            { flipbook_texture: "project/lava_2", atlas_tile: "lava", atlas_tile_variant: 2 },
        ],
    );

    assertEquals(merged, [
        { flipbook_texture: "module/lava_1", atlas_tile: "lava", atlas_tile_variant: 1 },
        { flipbook_texture: "project/lamp", atlas_tile: "lamp", frames: [3] },
        { flipbook_texture: "project/lava_2", atlas_tile: "lava", atlas_tile_variant: 2 },
    ]);
});
