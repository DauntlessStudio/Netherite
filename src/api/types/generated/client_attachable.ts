/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/attachables/attachables.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type ClientAttachable = {
	format_version?: FormatVersion;
} & (ActorAnimation180 | ActorAnimation1100);
/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * A minecraft item identifier.
 */
export type ItemIdentifier = string;
/**
 * Entity or attachable material
 */
export type Material = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
/**
 * The specification of animation controllers.
 */
export type AnimationControllers1 = unknown[];

/**
 * UNDOCUMENTED.
 */
export interface ActorAnimation180 {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: string;
	"minecraft:attachable": Attachables;
}
/**
 * The attachables definition for 1.8.0
 */
export interface Attachables {
	description: Description;
}
/**
 * UNDOCUMENTED: description.
 */
export interface Description {
	animations?: Animations;
	/**
	 * UNDOCUMENTED: animation controllers.
	 *
	 * @minItems 1
	 */
	animation_controllers?: [AnimationControllers, ...AnimationControllers[]];
	/**
	 * UNDOCUMENTED: enable attachables.
	 */
	enable_attachables?: boolean;
	geometry: Geometry;
	identifier: ItemIdentifier;
	item?: Item;
	materials?: Materials;
	/**
	 * UNDOCUMENTED: Minimum engine version.
	 */
	min_engine_version?: string;
	particle_effects?: ParticleEffects;
	particle_emitters?: ParticleEmitters;
	/**
	 * UNDOCUMENTED: render controllers.
	 *
	 * @minItems 1
	 */
	render_controllers?: [string, ...string[]];
	/**
	 * UNDOCUMENTED: sound effects.
	 *
	 * @minItems 1
	 */
	sound_effects?: [string, ...string[]];
	spawn_egg?: SpawnEgg;
	scripts?: Scripts;
	textures?: Textures;
}
/**
 * The connecting of animations in animations controllers with the actuall animations, names should corosponds.
 */
export interface Animations {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: animation controllers.
 */
export interface AnimationControllers {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: geometry.
 */
export interface Geometry {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED.
 */
export interface Item {
	/**
	 * UNDOCUMENTED.
	 */
	[k: string]: string;
}
export interface Materials {
	[k: string]: Material;
}
/**
 * UNDOCUMENTED: particle effects.
 */
export interface ParticleEffects {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: particle emitters.
 */
export interface ParticleEmitters {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: spawn egg.
 */
export interface SpawnEgg {
	/**
	 * UNDOCUMENTED: base colour.
	 */
	base_colour?: string;
	/**
	 * UNDOCUMENTED: overlay color.
	 */
	overlay_color?: string;
	/**
	 * UNDOCUMENTED: texture.
	 */
	texture?: string;
	/**
	 * UNDOCUMENTED: texture index.
	 */
	texture_index?: number;
}
/**
 * UNDOCUMENTED: scripts.
 */
export interface Scripts {
	/**
	 * UNDOCUMENTED: pre aninamtion.
	 */
	pre_animation?: MolangNumber[];
	/**
	 * UNDOCUMENTED: scale.
	 */
	scale?: string;
	/**
	 * UNDOCUMENTED: animate.
	 */
	animate?: (string | Animate)[];
	parent_setup?: MolangNumber;
}
/**
 * UNDOCUMENTED: oneOf[1].
 */
export interface Animate {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: textures.
 */
export interface Textures {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED.
 */
export interface ActorAnimation1100 {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: string;
	"minecraft:attachable": Attachables1;
}
/**
 * The attachables definition.
 */
export interface Attachables1 {
	description: Description1;
}
/**
 * UNDOCUMENTED: description.
 */
export interface Description1 {
	animations?: Animations1;
	animation_controllers?: AnimationControllers1;
	/**
	 * UNDOCUMENTED: enable attachables.
	 */
	enable_attachables?: boolean;
	geometry?: Geometry1;
	identifier: ItemIdentifier;
	item?: Item1;
	materials?: Materials1;
	/**
	 * The minimum engine needed to use this.
	 */
	min_engine_version?: string;
	particle_effects?: ParticleEffects1;
	particle_emitters?: ParticleEmitters1;
	/**
	 * UNDOCUMENTED: render controllers.
	 *
	 * @minItems 1
	 */
	render_controllers?: [string, ...string[]];
	scripts?: Scripts1;
	/**
	 * UNDOCUMENTED: sound effects.
	 *
	 * @minItems 1
	 */
	sound_effects?: [string, ...string[]];
	spawn_egg?: SpawnEgg1;
	textures?: Textures1;
}
/**
 * The collection of animations references.
 */
export interface Animations1 {
	/**
	 * A single animation reference.
	 */
	[k: string]: string;
}
/**
 * The geometry specification.
 */
export interface Geometry1 {
	/**
	 * A single geometry reference.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED.
 */
export interface Item1 {
	/**
	 * UNDOCUMENTED.
	 */
	[k: string]: string;
}
/**
 * A collection of material references.
 */
export interface Materials1 {
	[k: string]: Material;
}
/**
 * A collection of particle effect references.
 */
export interface ParticleEffects1 {
	/**
	 * A single particle effect reference.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: particle emitters.
 */
export interface ParticleEmitters1 {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: scripts.
 */
export interface Scripts1 {
	/**
	 * UNDOCUMENTED: animate.
	 *
	 * @minItems 1
	 */
	animate?: [string | Animate1, ...(string | Animate1)[]];
	/**
	 * UNDOCUMENTED: initialize.
	 */
	initialize?: MolangNumber[];
	/**
	 * UNDOCUMENTED: pre aninamtion.
	 */
	pre_animation?: MolangNumber[];
	parent_setup?: MolangNumber;
	scale?: MolangNumber;
}
/**
 * UNDOCUMENTED: oneOf[1].
 */
export interface Animate1 {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
/**
 * UNDOCUMENTED: spawn egg.
 */
export interface SpawnEgg1 {
	/**
	 * UNDOCUMENTED: base colour.
	 */
	base_colour?: string;
	/**
	 * UNDOCUMENTED: overlay color.
	 */
	overlay_color?: string;
	/**
	 * UNDOCUMENTED: texture.
	 */
	texture?: string;
	/**
	 * UNDOCUMENTED: texture index.
	 */
	texture_index?: number;
}
/**
 * UNDOCUMENTED: textures.
 */
export interface Textures1 {
	/**
	 * UNDOCUMENTED: additionalProperties.
	 */
	[k: string]: string;
}
