import * as netherite from "@coldiron/netherite/api";

const rcs: (string | { [key: string]: netherite.Molang })[] = ["controller.render.default"];

new netherite.MinecraftClientEntity({
    format_version: "1.10.0",
    "minecraft:client_entity": {
        description: {
            identifier: "full_entity",
            materials: { default: "entity_alphatest" },
            textures: { default: "textures/$PATH/entity/full/default" },
            geometry: { default: "geometry.$NAMESPACE.full" },
            animations: { walk: "animation.$NAMESPACE.full.walk", controller: "controller.animation.$NAMESPACE.full" },
            sound_effects: { step: "step.stone" },
            particle_effects: { smoke: "minecraft:basic_smoke_particle" },
            particle_emitters: { trail: "$NAMESPACE:trail" },
            scripts: {
                scale: 1.5,
                scalex: "1.0",
                scaley: 1,
                scalez: "q.is_baby ? 0.5 : 1",
                variables: { "v.size": "public" },
                animate: ["walk", { controller: "q.is_alive" }],
                initialize: ["v.size = 1;"],
                parent_setup: "v.chest_layer_visible = 0.0;",
                pre_animation: ["v.size = v.size + 1;"],
                should_update_effects_offscreen: true,
                should_update_bones_and_effects_offscreen: "q.is_alive",
            },
            enable_attachables: true,
            held_item_ignores_lighting: true,
            hide_armor: false,
            queryable_geometry: "default",
            spawn_egg: { base_color: "#ffffff", overlay_color: "#000000" },
            render_controllers: ["controller.render.default", { "controller.render.$NAMESPACE.glow": "q.is_powered" }],
        },
    },
}, "types").setRenderControllers(rcs);

new netherite.MinecraftClientEntity({
    "minecraft:client_entity": { description: { identifier: "$NAMESPACE:egg_texture", spawn_egg: { texture: "spawn_egg", texture_index: 2 } } },
}, "types");

netherite.MinecraftClientEntity.dummy("dummy", "types");
