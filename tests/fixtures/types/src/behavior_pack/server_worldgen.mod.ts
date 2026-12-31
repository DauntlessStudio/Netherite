import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerFeature({
    "minecraft:ore_feature": {
        description: { identifier: "ore_feature" },
        count: 8,
        replace_rules: [{ places_block: "$NAMESPACE:ore", may_replace: ["minecraft:stone", { name: "minecraft:deepslate" }] }],
    },
}, "types");

// Version-dependent properties, in the spelling of each version.
new netherite.MinecraftServerFeature({
    format_version: "1.13.0",
    "minecraft:scatter_feature": {
        description: { identifier: "$NAMESPACE:old_scatter" },
        places_feature: "$NAMESPACE:ore_feature",
        iterations: 1,
        x: 0,
        y: 0,
        z: 0,
    },
}, "types");
new netherite.MinecraftServerFeature({
    "minecraft:snap_to_surface_feature": {
        description: { identifier: "snap" },
        feature_to_snap: "$NAMESPACE:ore_feature",
        vertical_search_range: 12,
        surface: "floor",
    },
}, "types");
new netherite.MinecraftServerFeature({
    "minecraft:single_block_feature": {
        description: { identifier: "single" },
        places_block: [{ block: "minecraft:short_dry_grass", weight: 3 }],
        enforce_placement_rules: true,
        enforce_survivability_rules: true,
        may_attach_to: { min_sides_must_attach: 1, auto_rotate: false },
    },
}, "types");

new netherite.MinecraftServerFeatureRule({
    "minecraft:feature_rules": {
        description: { identifier: "ore_rule", places_feature: "$NAMESPACE:ore_feature" },
        conditions: {
            placement_pass: "underground_pass",
            "minecraft:biome_filter": [{ test: "has_biome_tag", operator: "==", value: "overworld" }],
        },
        distribution: {
            iterations: 10,
            x: { distribution: "uniform", extent: [0, 16] },
            y: "query.heightmap(variable.worldx, variable.worldz)",
            z: { distribution: "uniform", extent: [0, 16] },
        },
    },
}, "types");

const materials: netherite.ServerBiomeSurfaceMaterials = {
    top_material: "minecraft:grass_block",
    mid_material: "minecraft:dirt",
    sea_floor_material: "minecraft:gravel",
    foundation_material: "minecraft:stone",
    sea_material: "minecraft:water",
    sea_floor_depth: 7,
};

new netherite.MinecraftServerBiome({
    "minecraft:biome": {
        description: { identifier: "ashlands" },
        components: {
            "minecraft:climate": { temperature: 2, downfall: 0, snow_accumulation: [0, 0.125] },
            "minecraft:mountain_parameters": { top_slide: { enabled: false } },
            "minecraft:surface_material_adjustments": {
                adjustments: [{ materials: { top_material: "minecraft:gravel" }, noise_frequency_scale: 0.1, noise_range: [0.4, 1] }],
            },
            "minecraft:surface_builder": { builder: { type: "minecraft:overworld", ...materials } },
            "minecraft:replace_biomes": {
                replacements: [{ dimension: "minecraft:overworld", targets: ["minecraft:desert"], amount: 0.5, noise_frequency_scale: 1 }],
            },
        },
    },
}, "types").modify({ "minecraft:biome": { components: { "minecraft:tags": { tags: ["overworld"] } } } });

const _swamp: netherite.ServerBiomeSurfaceBuilder = { type: "minecraft:swamp", max_puddle_depth_below_sea_level: 1, ...materials };
const _end: netherite.ServerBiomeSurfaceBuilder = { type: "minecraft:the_end" };
// @ts-expect-error swamp needs max_puddle_depth_below_sea_level
const _badSwamp: netherite.ServerBiomeSurfaceBuilder = { type: "minecraft:swamp", ...materials };
// @ts-expect-error not a placement pass
const _badPass: netherite.ServerFeatureRulePlacementPass = "last_pass";
