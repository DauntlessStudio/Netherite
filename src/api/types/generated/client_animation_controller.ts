/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/animation_controllers/animation_controller.json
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
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;

/**
 * UNDOCUMENTED.
 */
export interface ClientAnimationController {
	format_version: FormatVersion;
	animation_controllers: AnimationControllersSchema;
}
/**
 * The animation controllers schema for.
 */
export interface AnimationControllersSchema {
	[k: string]: AAnimationController;
}
/**
 * A single animation controller.
 */
export interface AAnimationController {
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
	blend_transition?:
		| number
		| {
				/**
				 * Mapping of time since the animation was canceled, to the blend value at that time. A default key of time=0 to a blend value of 1.0 is provided if any other key is set and a blend value at time=0 hasn't already been set.
				 */
				[k: string]: number;
		  };
	/**
	 * When blending a transition to another state, animate each euler axis through the shortest rotation, instead of by value.
	 */
	blend_via_shortest_path?: boolean;
	/**
	 * The effects to be emitted.
	 */
	particle_effects?: ParticleEffectSpec[];
	/**
	 * Collection of sounds to trigger on entry to this animation state.
	 */
	sound_effects?: {
		/**
		 * Valid sound effect names should be listed in the entity's resource_definition json file.
		 */
		effect: string;
		/**
		 * The name of a locator on the actor where the effect should be located.
		 */
		locator?: string;
	}[];
	/**
	 * The transition definition for.
	 */
	transitions?: Animationspec[];
	variables?: {
		[k: string]: {
			input: MolangNumber;
			remap_curve?: RemapCurve;
		};
	};
	/**
	 * Sets molang on data on entry.
	 */
	on_entry?: string[];
	/**
	 * Sets molang on data on exit.
	 */
	on_exit?: string[];
}
/**
 * A object specification on how to transition.
 */
export interface AnimationSpecification {
	[k: string]: Molang | number;
}
export interface ParticleEffectSpec {
	/**
	 * Set to false to have the effect spawned in the world without being bound to an actor (by default an effect is bound to the actor).
	 */
	bind_to_actor?: false;
	/**
	 * The name of a particle effect that should be played.
	 */
	effect: string;
	/**
	 * The name of a locator on the actor where the effect should be located.
	 */
	locator?: string;
	/**
	 * A molang script that will be run when the particle emitter is initialized.
	 */
	pre_effect_script?: string;
}
export interface RemapCurve {
	[k: string]: number;
}
