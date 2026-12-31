import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerAnimation({
    format_version: "1.8.0",
    animations: {
        "animation.$NAMESPACE.full": {
            loop: true,
            animation_length: 2,
            anim_time_update: "query.anim_time + query.delta_time",
            timeline: { "0.0": "/say hi", "1.0": ["@s $NAMESPACE:pulse", "variable.x = 1;"] },
        },
    },
}, "full_animation", "types");

new netherite.MinecraftServerAnimation({ animations: { "animation.$NAMESPACE.a": {} } }, "loose_animation", "types")
    .modify({ animations: { "animation.$NAMESPACE.b": { loop: false } } });

new netherite.MinecraftServerAnimationController({
    animation_controllers: {
        "controller.animation.$NAMESPACE.full": {
            initial_state: "default",
            states: {
                default: { transitions: [{ landed: "query.is_on_ground" }] },
                landed: {
                    animations: ["pulse", { spin: "query.is_moving" }],
                    on_entry: ["/say landed"],
                    on_exit: ["@s $NAMESPACE:left"],
                    transitions: [{ default: "!query.is_on_ground" }],
                },
            },
        },
    },
}, "full_controller", "types");

// @ts-expect-error bones are for resource pack animations
const _bones: netherite.ServerAnimation = { bones: {} };
