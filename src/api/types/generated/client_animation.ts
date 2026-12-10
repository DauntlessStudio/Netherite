/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/animations/actor_animation.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
/**
 * An array of 3 items that describe the bones position.
 *
 * @minItems 3
 * @maxItems 3
 */
export type PositionArray = [MolangNumber, MolangNumber, MolangNumber];
/**
 * An array of 3 items that describe the bones rotation.
 *
 * @minItems 3
 * @maxItems 3
 */
export type RotationArray = [MolangNumber, MolangNumber, MolangNumber];
/**
 * An array of 3 items that describe the bones scale.
 *
 * @minItems 3
 * @maxItems 3
 */
export type ScaleArray = [MolangNumber, MolangNumber, MolangNumber];
/**
 * Molang definition.
 */
export type Molang = string;

/**
 * The RP animation that changes an actors models, or molang data.
 */
export interface ClientAnimation {
	format_version: FormatVersion;
	animations: AnimationsSchema;
}
/**
 * The animation specification.
 */
export interface AnimationsSchema {
	[k: string]: Animation;
}
/**
 * The animation specification.
 */
export interface Animation {
	anim_time_update?: MolangNumber;
	/**
	 * Override calculated value (set as the last keyframe time) and set animation length in seconds.
	 */
	animation_length?: number;
	blend_weight?: MolangNumber;
	bones?: Bones;
	/**
	 * Should this animation stop, loop, or stay on the last frame when finished (true, false, hold_on_last_frame).
	 */
	loop?: boolean | "hold_on_last_frame";
	loop_delay?: MolangNumber;
	/**
	 * Reset bones in this animation to the default pose before applying this animation.
	 */
	override_previous_animation?: boolean;
	particle_effects?: ParticleEffects;
	start_delay?: MolangNumber;
	sound_effects?: SoundEffect;
	timeline?: Timeline;
}
/**
 * Defines how the bones in an animation move or transform.
 */
export interface Bones {
	[k: string]: BoneTransformation;
}
/**
 * The bone definition that declare how it transforms during animation.
 */
export interface BoneTransformation {
	/**
	 * The Position transformation during this animation.
	 */
	position?:
		| PositionArray
		| {
				/**
				 * A single point in time.
				 */
				[k: string]:
					| MolangNumber
					| PositionArray
					| {
							/**
							 * UNDOCUMENTED.
							 */
							lerp_mode?: "linear" | "catmullrom";
							pre?: PositionArray;
							post?: PositionArray;
					  };
		  };
	/**
	 * The rotation transformation during this animation.
	 */
	rotation?:
		| RotationArray
		| {
				/**
				 * A single point in time.
				 */
				[k: string]:
					| MolangNumber
					| RotationArray
					| {
							/**
							 * UNDOCUMENTED.
							 */
							lerp_mode?: "linear" | "catmullrom";
							pre?: RotationArray;
							post?: RotationArray;
					  };
		  };
	relative_to?: RelativeTo;
	/**
	 * UNDOCUMENTED.
	 */
	scale?:
		| MolangNumber
		| ScaleArray
		| {
				/**
				 * A single point in time.
				 */
				[k: string]:
					| MolangNumber
					| ScaleArray
					| {
							/**
							 * UNDOCUMENTED.
							 */
							lerp_mode?: "linear" | "catmullrom";
							pre?: ScaleArray;
							post?: ScaleArray;
					  };
		  };
}
/**
 * If set, makes the bone rotation relative to the entity instead of the bone's parent.
 */
export interface RelativeTo {
	/**
	 * If set, makes the bone rotation relative to the entity instead of the bone's parent.
	 */
	rotation?: string;
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleEffects {
	/**
	 * A single point in time.
	 */
	[k: string]: ParticleEffect | ParticleEffect[];
}
export interface ParticleEffect {
	/**
	 * The name of a particle effect that should be played.
	 */
	effect: string;
	/**
	 * The name of a locator on the actor where the effect should be located.
	 */
	locator?: string;
	pre_effect_script?: Molang;
	/**
	 * Set to false to have the effect spawned in the world without being bound to an actor (by default an effect is bound to the actor).
	 */
	bind_to_actor?: false;
}
/**
 * UNDOCUMENTED.
 */
export interface SoundEffect {
	/**
	 * A single point in time.
	 */
	[k: string]: SoundEffect1 | SoundEffect1[];
}
export interface SoundEffect1 {
	/**
	 * Valid sound effect names should be listed in the entity's resource_definition json file.
	 */
	effect?: string;
	/**
	 * The name of a locator on the actor where the effect should be located.
	 */
	locator?: string;
}
/**
 * The time line.
 */
export interface Timeline {
	[k: string]: string | string[];
}
