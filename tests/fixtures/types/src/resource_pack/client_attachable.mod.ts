import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientAttachable({
    format_version: "1.10.0",
    "minecraft:attachable": {
        description: {
            identifier: "full_attachable",
            item: { "$NAMESPACE:full_attachable": "q.is_owner_identifier_any('minecraft:player')" },
            materials: { default: "entity_alphatest", enchanted: "entity_alphatest_glint" },
            textures: { default: "textures/$PATH/attachables/full", enchanted: "textures/misc/enchanted_item_glint" },
            geometry: { default: "geometry.$NAMESPACE.full" },
            animations: { hold: "animation.$NAMESPACE.full.hold" },
            sound_effects: { swing: "random.swing" },
            particle_effects: { sparkle: "$NAMESPACE:sparkle" },
            particle_emitters: { trail: "$NAMESPACE:trail" },
            scripts: {
                scale: "1.0",
                scalex: "1.0",
                scaley: "1.0",
                scalez: "1.0",
                variables: { "v.is_holding": "public" },
                animate: ["hold", { swing: "q.is_using_item" }],
                initialize: ["v.is_first_person = 0.0;"],
                parent_setup: "v.helmet_layer_visible = 0.0;",
                pre_animation: ["v.is_first_person = c.owning_entity->v.is_first_person;"],
                should_update_effects_offscreen: true,
                should_update_bones_and_effects_offscreen: true,
            },
            render_controllers: ["controller.render.item_default", { "controller.render.$NAMESPACE.glint": "q.is_enchanted" }],
        },
    },
}, "types");

new netherite.MinecraftClientAttachable({ "minecraft:attachable": { description: { identifier: "$NAMESPACE:loose_attachable" } } }, "types");

netherite.MinecraftClientAttachable.armor("steel_helmet", "helmet", "types");
netherite.MinecraftClientAttachable.skeletal("sword");
