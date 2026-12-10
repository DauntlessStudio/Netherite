import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerRecipe({
    "minecraft:recipe_shaped": {
        description: { identifier: "$NAMESPACE:shaped" },
        tags: ["crafting_table"],
        pattern: ["##", "##"],
        key: { "#": { item: "minecraft:stick" } },
        unlock: [{ item: "minecraft:stick" }],
        result: [{ item: "$NAMESPACE:shaped_item", count: 2 }, "minecraft:stick"],
    },
}, "types");

new netherite.MinecraftServerRecipe({
    format_version: "1.20.10",
    "minecraft:recipe_shapeless": {
        description: { identifier: "$NAMESPACE:shapeless" },
        group: "misc",
        tags: ["crafting_table"],
        ingredients: [{ item: "minecraft:dirt", data: 0, count: 2 }, { tag: "minecraft:logs" }],
        unlock: [{ item: "minecraft:dirt", data: 0 }],
        result: [{ item: "$NAMESPACE:shapeless_item" }],
    },
}, "types");

new netherite.MinecraftServerRecipe({
    "minecraft:recipe_furnace": {
        description: { identifier: "$NAMESPACE:furnace" },
        // @ts-expect-error Outdated: furnace recipes have no `group`.
        group: "food",
        tags: ["furnace", "smoker", "campfire"],
        priority: 0,
        input: "minecraft:beef",
        output: "minecraft:cooked_beef",
    },
}, "types");

new netherite.MinecraftServerRecipe({
    "minecraft:recipe_brewing_mix": {
        description: { identifier: "$NAMESPACE:brewing" },
        // @ts-expect-error Outdated: brewing recipes have no `group`.
        group: "brewing",
        tags: ["brewing_stand"],
        input: "minecraft:potion_type:water",
        reagent: "minecraft:nether_wart",
        output: "minecraft:potion_type:awkward",
    },
}, "types");

// Forms the hand-written types allowed that vanilla never uses.
const _oldUnlock: netherite.ServerRecipeShapedData = {
    description: { identifier: "$NAMESPACE:old" },
    tags: ["crafting_table"],
    // @ts-expect-error Outdated: a context unlock is a single object, `{ context: "PlayerInWater" }`, not a list entry.
    unlock: [{ context: "PlayerInWater" }],
};
// @ts-expect-error Outdated: furnace output is an item identifier string.
const _oldOutput: netherite.ServerRecipeFurnaceData = { description: {}, output: { item: "minecraft:cooked_beef" } };
