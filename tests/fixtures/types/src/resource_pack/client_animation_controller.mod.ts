import * as netherite from "@coldiron/netherite/api";

// Every property the API accepted before the move to generated types.
const controller = new netherite.MinecraftClientAnimationController({
    format_version: "1.10.0",
    animation_controllers: {
        "controller.animation.$NAMESPACE.full": {
            initial_state: "default",
            states: {
                default: {
                    animations: ["idle", { walk: "q.modified_move_speed" }],
                    transitions: [{ moving: "q.is_moving" }],
                    blend_transition: 0.2,
                    on_entry: ["v.state = 0;"],
                    on_exit: ["v.state = 1;"],
                },
                moving: {
                    transitions: [{ default: "!q.is_moving" }],
                },
            },
        },
    },
}, "full_controller", "types");

// Format version is optional when constructing.
const loose = new netherite.MinecraftClientAnimationController({
    animation_controllers: { "controller.animation.$NAMESPACE.loose": { states: { default: {} } } },
}, "loose_controller", "types");

loose.modify({ animation_controllers: { "controller.animation.$NAMESPACE.loose": { initial_state: "default", states: {} } } });
const _states: netherite.ClientAnimationController = controller.AnimationController.animation_controllers!["controller.animation.$NAMESPACE.full"];
const _state: netherite.ClientAnimationControllerState = _states.states.default;

netherite.MinecraftClientAnimationController.skeletalAttachable("sword", "types");
