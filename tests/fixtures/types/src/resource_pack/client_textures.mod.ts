import * as netherite from "@coldiron/netherite/api";

const items = new netherite.MinecraftClientItemTexture({
    texture_data: {
        $NAMESPACE_single: { textures: "textures/items/single" },
        $NAMESPACE_list: { textures: ["textures/items/a", "textures/items/b"] },
    },
});
items.ItemTexture.texture_data!["$NAMESPACE_late"] = { textures: "textures/items/late" };

const terrain = new netherite.MinecraftClientTerrainTexture({
    num_mip_levels: 2,
    padding: 4,
    texture_data: {
        $NAMESPACE_block: { textures: "textures/blocks/block" },
        $NAMESPACE_quad: { quad: 1, textures: ["textures/blocks/a", { path: "textures/blocks/b", overlay_color: "#79c05a" }] },
    },
});
terrain.TerrainTexture.texture_data!["$NAMESPACE_late"] = { textures: "textures/blocks/late" };
const _data: netherite.TerrainTextureData = { textures: "textures/blocks/x" };
const _tex: netherite.TerrainTexture = { path: "textures/blocks/x", overlay_color: "#ffffff" };

new netherite.MinecraftClientBlocks({
    "$NAMESPACE:full": {
        sound: "stone",
        ambient_occlusion_exponent: 1,
        carried_textures: "$NAMESPACE_block",
        isotropic: { up: true, down: false },
        textures: { up: "$NAMESPACE_block", down: "$NAMESPACE_block", side: "$NAMESPACE_block" },
    },
    "$NAMESPACE:simple": { textures: "$NAMESPACE_block", isotropic: true },
});
