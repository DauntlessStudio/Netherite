import type * as Generated from "./generated/client_animation_controller.ts";
import type { Optional } from "./open.ts";

/**
 * A client animation controller file (`RP/animation_controllers/*.ac.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_animation_controller.ts`.
 */
export type ClientAnimationControllerStrict = Generated.ClientAnimationController;
/** A client animation controller file in which `format_version` and `animation_controllers` may be left out. */
export type ClientAnimationControllerLoose = Optional<Generated.ClientAnimationController, "format_version" | "animation_controllers">;
/** The `animation_controllers` object, keyed by controller identifier (`controller.animation.<name>`). */
export type ClientAnimationControllers = Generated.AnimationControllersSchema;
/** A single animation controller. */
export type ClientAnimationController = Generated.AAnimationController;
/** The `states` object of an animation controller, keyed by state name. */
export type ClientAnimationControllerStates = Generated.States;
/** A single animation controller state. */
export type ClientAnimationControllerState = Generated.AnimationState;
/** An entry in a state's `animations` or `transitions`: a name, or `{ name: molang }`. */
export type ClientAnimationControllerAnimationSpec = Generated.Animationspec;
/** A particle effect emitted when a state is entered. */
export type ClientAnimationControllerParticleEffect = Generated.ParticleEffectSpec;
/** A sound effect played when a state is entered. */
export type ClientAnimationControllerSoundEffect = NonNullable<Generated.AnimationState["sound_effects"]>[number];
/** A remap curve for a state variable, mapping input values to output values. */
export type ClientAnimationControllerRemapCurve = Generated.RemapCurve;
