import * as netherite from "@coldiron/netherite/api";

const materials: Record<string, string>[] = [{ "*": "Material.default" }];

new netherite.MinecraftClientRenderController({
    format_version: "1.10.0",
    render_controllers: {
        "controller.render.$NAMESPACE.full": {
            arrays: {
                textures: { "Array.skins": ["Texture.default", "Texture.alt"] },
                geometries: { "Array.geos": ["Geometry.default"] },
                materials: { "Array.mats": ["Material.default"] },
            },
            geometry: "Geometry.default",
            materials: [{ "*": "Material.default" }, { "body": "Array.mats[0]" }],
            textures: ["Array.skins[q.variant]"],
            part_visibility: [{ "*": true }, { head: "q.is_baby" }, { leg: false }],
            color: { r: "1.0", g: "1.0", b: "1.0", a: "1.0" },
            is_hurt_color: { r: "1.0", g: "0.0", b: "0.0", a: "0.5" },
            filter_lighting: true,
            ignore_lighting: false,
            light_color_multiplier: "q.is_on_fire ? 2 : 1",
        },
        "controller.render.$NAMESPACE.variable": {
            geometry: "Geometry.default",
            materials,
            textures: ["Texture.default"],
        },
    },
}, "full_rc", "types");

new netherite.MinecraftClientRenderController({}, "empty_rc", "types");
netherite.MinecraftClientRenderController.default("dummy", "types");
