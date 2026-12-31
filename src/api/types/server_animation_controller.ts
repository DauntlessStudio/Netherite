import type * as Generated from "./generated/server_animation_controller.ts";
import type { Optional } from "./open.ts";

/**
 * A behavior pack animation controller file (`BP/animation_controllers/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_animation_controller.ts`.
 */
export type ServerAnimationControllerStrict = Generated.ServerAnimationController;
/** A behavior pack animation controller file in which `format_version` may be left out (defaults to `1.10.0`). */
export type ServerAnimationControllerLoose = Optional<Generated.ServerAnimationController, "format_version">;
/** The `animation_controllers` object, keyed by controller identifier (`controller.animation.<name>`). */
export type ServerAnimationControllers = Generated.AnimationControllers;
/** A single animation controller. */
export type ServerAnimationController = Generated.AnimationController;
/** The `states` object of an animation controller, keyed by state name. */
export type ServerAnimationControllerStates = Generated.States;
/** A single animation controller state. */
export type ServerAnimationControllerState = Generated.AnimationState;
