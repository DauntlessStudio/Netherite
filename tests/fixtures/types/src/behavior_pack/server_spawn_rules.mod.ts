import * as netherite from "@coldiron/netherite/api";

// Every condition component.
const everything: netherite.ServerSpawnRulesCondition = {
    "minecraft:biome_filter": [
        { test: "has_biome_tag", value: "frozen" },
        { test: "has_biome_tag", operator: "not", value: "ocean" },
    ],
    "minecraft:brightness_filter": { min: 0, max: 7, adjust_for_weather: true },
    "minecraft:delay_filter": { min: 10, max: 20, identifier: "minecraft:pillager", spawn_chance: 20 },
    "minecraft:density_limit": { surface: 4, underground: 2 },
    "minecraft:difficulty_filter": { min: "easy", max: "hard" },
    "minecraft:disallow_spawns_in_bubble": {},
    "minecraft:distance_filter": { min: 24, max: 48 },
    "minecraft:height_filter": { min: 0, max: 63 },
    "minecraft:herd": { min_size: 1, max_size: 4, event: "minecraft:entity_born", event_skip_count: 2, initial_event: "test:leader", initial_event_count: 1 },
    "minecraft:mob_event_filter": { event: "minecraft:pillager_patrols_event" },
    "minecraft:permute_type": [
        { weight: 95, entity_type: "minecraft:zombie" },
        { weight: 5, entity_type: "minecraft:zombie_villager", guaranteed_count: 1 },
    ],
    "minecraft:player_in_village_filter": { distance: 48, village_border_tolerance: 10 },
    "minecraft:spawn_event": { event: "test:spawned" },
    "minecraft:spawns_above_block_filter": { blocks: ["minecraft:stone"], distance: 10 },
    "minecraft:spawns_lava": {},
    "minecraft:spawns_on_block_filter": ["minecraft:grass_block", "minecraft:snow"],
    "minecraft:spawns_on_block_prevented_filter": ["minecraft:nether_wart_block"],
    "minecraft:spawns_on_surface": {},
    "minecraft:spawns_underground": {},
    "minecraft:spawns_underwater": {},
    "minecraft:weight": { default: 100, rarity: 2 },
    "minecraft:world_age_filter": { min: 6000 },
};

new netherite.MinecraftServerSpawnRules({
    format_version: "1.17.0",
    "minecraft:spawn_rules": {
        description: { identifier: "$NAMESPACE:full_spawn_rules", population_control: "monster" },
        conditions: [
            everything,
            {
                // As in vanilla's wolf.json and horse.json.
                "minecraft:spawns_on_block_filter": [{ name: "minecraft:podzol" }, { name: "minecraft:grass_block" }],
                "minecraft:herd": [{ min_size: 2, max_size: 6, event: "test:white" }, { min_size: 2, max_size: 6, event: "test:brown" }],
                "minecraft:biome_filter": {
                    all_of: [
                        { test: "has_biome_tag", value: "taiga" },
                        { test: "has_biome_tag", operator: "not", value: "cold" },
                    ],
                },
            },
            { "minecraft:spawns_on_block_filter": "minecraft:grass_block" },
        ],
    },
}, "types");

new netherite.MinecraftServerSpawnRules({
    "minecraft:spawn_rules": {
        description: { identifier: "loose_spawn_rules", population_control: "animal" },
        conditions: [{ "minecraft:spawns_on_surface": {} }],
    },
}, "types").modify({
    "minecraft:spawn_rules": { conditions: [{ "minecraft:spawns_underground": {} }] },
});

// @ts-expect-error not a population pool
const _badPool: netherite.ServerSpawnRulesPopulationControl = "villager";
