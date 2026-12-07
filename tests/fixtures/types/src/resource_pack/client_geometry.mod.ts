import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientGeometry({
    format_version: "1.12.0",
    "minecraft:geometry": [{
        description: {
            identifier: "geometry.$NAMESPACE.full",
            texture_width: 64,
            texture_height: 64,
            visible_bounds_width: 2,
            visible_bounds_height: 2,
            visible_bounds_offset: [0, 1, 0],
        },
        bones: [
            { name: "root", pivot: [0, 0, 0] },
            {
                name: "body",
                parent: "root",
                pivot: [0, 12, 0],
                rotation: [0, 45, 0],
                mirror: true,
                cubes: [
                    { origin: [-4, 0, -4], size: [8, 8, 8], uv: [0, 0], inflate: 0.5 },
                    { origin: [-1, 8, -1], size: [2, 2, 2], uv: { north: { uv: [0, 0], uv_size: [2, 2] }, up: { uv: [2, 0] } } },
                ],
            },
        ],
    }],
}, "full_geo", "types");

new netherite.MinecraftClientGeometry({
    "minecraft:geometry": [{ description: { identifier: "geometry.$NAMESPACE.loose" } }],
}, "loose_geo", "types");

new netherite.MinecraftClientGeometry({
    format_version: "1.8.0",
    "geometry.legacy": {
        texturewidth: 64,
        textureheight: 32,
        visible_bounds_offset: [0, 1, 0],
        bones: [{ name: "body", pivot: [0, 0, 0], neverRender: true, cubes: [{ origin: [0, 0, 0], size: [1, 1, 1], uv: [0, 0] }] }],
    },
}, "legacy_geo", "types");

netherite.MinecraftClientGeometry.cube("cube", "types");
netherite.MinecraftClientGeometry.armor("armor");
netherite.MinecraftClientGeometry.skeletalAttachable("sword");
