import * as netherite from "@coldiron/netherite/api";

// Every loot function the hand-written types listed.
const functions: netherite.ServerLootItemFunction[] = [
    { function: "set_count", count: { min: 1, max: 3 } },
    { function: "set_name", name: "Named" },
    { function: "set_lore", lore: ["Line 1"] },
    { function: "set_data", data: 2 },
    { function: "random_block_state", block_state: "color", values: { min: 0, max: 3 } },
    { function: "random_aux_value", values: { min: 0, max: 3 } },
    { function: "set_damage", damage: { min: 0, max: 1 } },
    { function: "furnace_smelt" },
    { function: "set_book_contents", title: "Book", author: "Netherite", pages: ["Page 1"] },
    { function: "exploration_map", destination: "monument" },
    { function: "set_banner_details", type: 1 },
    { function: "random_dye" },
    { function: "set_actor_id", id: "minecraft:pig" },
    { function: "fill_container", loot_table: "loot_tables/chests/simple_dungeon.json" },
    { function: "enchant_with_levels", treasure: true, levels: { min: 5, max: 10 } },
    { function: "enchant_book_for_trading", base_cost: 2, base_random_cost: 5, per_level_cost: 3, per_level_random_cost: 10 },
    { function: "enchant_randomly" },
    { function: "enchant_random_gear", chance: 0.5 },
    { function: "specific_enchants", enchants: [{ id: "sharpness", level: [1, 3] }] },
    { function: "set_data_from_color_index" },
];

const conditions: netherite.ServerLootTableCondition[] = [
    { condition: "random_chance", chance: 0.5 },
    { condition: "killed_by_player" },
    { condition: "killed_by_player_or_pets" },
    { condition: "random_difficulty_chance", default_chance: 0.5, peaceful: 0, hard: 0.6 },
    { condition: "bool_property", domain: "minecraft:has_nectar", value: true },
    { condition: "killed_by_entity", entity_type: "minecraft:zombie" },
    { condition: "random_chance_with_looting", chance: 0.1, looting_multiplier: 0.05 },
    { condition: "entity_killed", entity_type: "minecraft:skeleton" },
    { condition: "has_variant", value: 1 },
    { condition: "damaged_by_entity", entity_type: "minecraft:creeper" },
    { condition: "passenger_of_entity", entity_type: "minecraft:boat" },
    { condition: "is_baby" },
    { condition: "random_regional_difficulty_chance", max_chance: 0.5 },
    { condition: "has_mark_variant", value: 2 },
];

new netherite.MinecraftServerLootTable("full_loot", {
    pools: [
        {
            rolls: { min: 1, max: 2 },
            bonus_rolls: 1,
            conditions,
            entries: [
                { type: "item", name: "minecraft:diamond", weight: 1, functions },
                { type: "loot_table", name: "loot_tables/chests/simple_dungeon.json", weight: 2 },
            ],
        },
        {
            tiers: { initial_range: 2, bonus_rolls: 3, bonus_chance: 0.095 },
            entries: [{ type: "item", name: "minecraft:iron_ingot", weight: 1 }],
        },
        {
            rolls: 1,
            entries: [{
                type: "item",
                name: "minecraft:porkchop",
                functions: [{ function: "furnace_smelt", conditions: [{ condition: "entity_properties", entity: "this", properties: { on_fire: true } }] }],
            }],
        },
    ],
}, "types");

const item: netherite.ServerTradeTableItem = { item: "minecraft:emerald", quantity: { min: 1, max: 2 }, price_multiplier: 0.05, functions };
const trade: netherite.ServerTradeTableTrade = { wants: [item], gives: [{ item: "minecraft:diamond" }], max_uses: 12, reward_exp: true, trader_exp: 5 };
const tiers: netherite.ServerTradeTableTier[] = [
    { total_exp_required: 0, trades: [trade] },
    { trades: [trade] },
    { groups: [{ num_to_select: 1, trades: [trade] }] },
];

new netherite.MinecraftServerTradeTable("full_trades", { tiers }, "types");

// Outdated: `bonus_chance` belongs in a tiered pool's `tiers`, not on the pool.
// @ts-expect-error bonus_chance is not a pool property
const _oldPool: netherite.ServerLootTablePool = { rolls: 1, bonus_chance: 0.5, entries: [] };
