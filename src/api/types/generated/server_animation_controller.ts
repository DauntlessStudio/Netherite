/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/animation_controllers/animation_controller.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
export type Animationspec = string | AnimationSpecification;
/**
 * Molang definition.
 */
export type Molang = string;
/**
 * The event or commands to execute.
 */
export type Commands = string;

/**
 * Animation controller for behaviors.
 */
export interface ServerAnimationController {
	format_version: FormatVersion;
	animation_controllers: AnimationControllers;
}
/**
 * The animation controllers schema for.
 */
export interface AnimationControllers {
	[k: string]: AnimationController;
}
/**
 * A single animation controller.
 */
export interface AnimationController {
	states: States;
	/**
	 * The state to start with, if not specified state at position 0 in the array is used.
	 */
	initial_state?: string;
}
/**
 * The states of this animation controller.
 */
export interface States {
	[k: string]: AnimationState;
}
/**
 * Animation state.
 */
export interface AnimationState {
	/**
	 * The animations definition for.
	 */
	animations?: Animationspec[];
	/**
	 * Events, commands or transitions to preform on entry of this state.
	 */
	on_entry?: Commands[];
	/**
	 * Events, commands or transitions to preform on exit of this state.
	 */
	on_exit?: Commands[];
	/**
	 * The transition definition for.
	 */
	transitions?: Transition[];
}
/**
 * A object specification on when to animate.
 */
export interface AnimationSpecification {
	[k: string]: Molang;
}
/**
 * A transition to another state.
 */
export interface Transition {
	[k: string]: Molang;
}
