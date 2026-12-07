import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientAnimation({
    format_version: "1.10.0",
    animations: {
        "animation.$NAMESPACE.full": {
            loop: "hold_on_last_frame",
            animation_length: 1,
            blend_weight: "q.is_moving",
            override_previous_animation: true,
            bones: {
                body: {
                    rotation: [0, "q.life_time * 10", 0],
                    position: { "0.0": [0, 0, 0], "0.5": { pre: [0, 1, 0], post: [0, 1, 0], lerp_mode: "catmullrom" }, "1.0": [0, 0, 0] },
                    scale: 1.5,
                },
                // @ts-expect-error Outdated: rotation and position take [x, y, z] or keyframes, not a single value.
                head: { rotation: "q.life_time" },
                // @ts-expect-error Outdated: position takes [x, y, z] or keyframes, not a single value.
                neck: { position: 2 },
            },
            timeline: { "0.0": "v.started = 1;", "1.0": ["v.started = 0;"] },
        },
    },
}, "full_animation", "types");

new netherite.MinecraftClientAnimation({
    animations: { "animation.$NAMESPACE.loose": {} },
}, "loose_animation", "types").modify({ animations: { "animation.$NAMESPACE.loose": { loop: true } } });

netherite.MinecraftClientAnimation.skeletalAttachable("sword", "types");
