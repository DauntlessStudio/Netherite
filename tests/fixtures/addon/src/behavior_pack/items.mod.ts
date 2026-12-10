import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerItem({
    format_version: "$FORMATVERSION",
    "minecraft:item": {
        description: { identifier: "mod_item" },
        components: {},
    },
});

new netherite.MinecraftClientItemTexture({
    texture_data: {
        mod_item: { textures: "textures/items/mod_item" },
        shared_item: { textures: "textures/items/from_mod" },
    },
});
