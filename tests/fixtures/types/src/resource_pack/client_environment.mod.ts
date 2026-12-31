import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientFog({
    "minecraft:fog_settings": {
        description: { identifier: "ashlands_fog" },
        distance: {
            air: { fog_start: 0.2, fog_end: 0.8, fog_color: "#3b2b2b", render_distance_type: "render" },
        },
        volumetric: { density: { air: { max_density: 0.1, uniform: true } } },
    },
}, "types");

new netherite.MinecraftClientBiome({
    "minecraft:client_biome": {
        description: { identifier: "ashlands" },
        components: {
            "minecraft:fog_appearance": { fog_identifier: "$NAMESPACE:ashlands_fog" },
            "minecraft:grass_appearance": { grass_is_shaded: true },
        },
    },
}, "types").modify({ "minecraft:client_biome": { components: { "minecraft:sky_color": { sky_color: "#3b2b2b" } } } });

new netherite.MinecraftClientTextureSet({
    "minecraft:texture_set": { color: "steel", normal: "steel_normal", metalness_emissive_roughness_subsurface: [0, 0, 255, 0] },
}, "steel", "types");

new netherite.MinecraftClientFlipbookTextures([
    { flipbook_texture: "textures/blocks/lamp", atlas_tile: "$NAMESPACE_lamp", ticks_per_frame: 4, frames: [0, 1] },
]).modify([{ flipbook_texture: "textures/blocks/lava", atlas_tile: "$NAMESPACE_lava" }]);

// @ts-expect-error an entry needs the atlas_tile it animates
const _flipbook: netherite.ClientFlipbookTexture = { flipbook_texture: "textures/blocks/lamp" };
