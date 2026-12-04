/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/entity/entity.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type ClientEntity = ActorEntity180 | ActorEntity1100;
/**
 * A minecraft entity identifier.
 */
export type EntityIdentifier = string;
/**
 * Entity or attachable material
 */
export type Material = string;
/**
 * Molang definition.
 */
export type Molang = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * The minecraft molang definition that results in a boolean.
 */
export type MolangBoolean = string | boolean;

/**
 * A client side entity definition.
 */
export interface ActorEntity180 {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: "1.8.0";
	"minecraft:client_entity": ClientEntity1;
}
/**
 * The entity description for clientside rendering, animations and models.
 */
export interface ClientEntity1 {
	description: Description;
}
/**
 * The entity description for clientside rendering, animations and models.
 */
export interface Description {
	animations?: Animations;
	/**
	 * A reference to an animation controller.
	 *
	 * @minItems 1
	 */
	animation_controllers?: [AnimationControllers, ...AnimationControllers[]];
	/**
	 * UNDOCUMENTED: enable attachables.
	 */
	enable_attachables?: boolean;
	geometry?: Geometry;
	/**
	 * Hides or shows the possible armor.
	 */
	hide_armor?: boolean;
	/**
	 * This determines if the item held by an entity should render fully lit up (if true), or depending on surrounding lighting.
	 */
	held_item_ignores_lighting?: boolean;
	identifier: EntityIdentifier;
	materials?: Materials;
	/**
	 * The minimum engine version to be used.
	 */
	min_engine_version?: string;
	particle_effects?: ParticleEffects;
	particle_emitters?: ParticleEmitters;
	/**
	 * Players can reference Render Controllers from the vanilla Minecraft Resource Pack or create their own. Custom Render Controllers should be in the textures folder at the root of the Resource Pack.
	 *
	 * @minItems 1
	 */
	render_controllers?: [
		(
			| string
			| {
					/**
					 * A render controller activate on conditional.
					 */
					[k: string]: string;
			  }
		),
		...(
			| string
			| {
					/**
					 * A render controller activate on conditional.
					 */
					[k: string]: string;
			  }
		)[]
	];
	scripts?: Scripts;
	sound_effects?: SoundEffects;
	spawn_egg?: SpawnEgg;
	textures?: Textures;
}
/**
 * These names are used by the animation controller JSON. Players can reference animations from the vanilla Minecraft Resource Pack or create their own. Custom animations should be in the animation folder at the root of the Resource Pack.
 */
export interface Animations {
	/**
	 * These names are used by the animation controller JSON. Players can reference animations from the vanilla Minecraft Resource Pack or create their own. Custom animations should be in the animation folder at the root of the Resource Pack.
	 */
	[k: string]: string;
}
/**
 * A collection of animation controllers.
 */
export interface AnimationControllers {
	/**
	 * A reference to an animation.
	 */
	[k: string]: string;
}
/**
 * The reference to defined geometries in `<resource pack>/models/'.
 */
export interface Geometry {
	/**
	 * The reference to the geometry.
	 */
	[k: string]: string;
}
/**
 * A collection of material definitions.
 */
export interface Materials {
	[k: string]: Material;
}
/**
 * Keys are required and need to be unique from all other keys in the animation controllers. Players can reference particles from the vanilla Minecraft Resource Pack or create their own. Custom particles should be in the particle folder at the root of the Resource Pack.
 */
export interface ParticleEffects {
	/**
	 * Particle reference.
	 */
	[k: string]: string;
}
/**
 * A collection of particle emitters definitions.
 */
export interface ParticleEmitters {
	/**
	 * Particle emitter reference.
	 */
	[k: string]: string;
}
/**
 * The place where variables, and animations / controller to be run is specified.
 */
export interface Scripts {
	/**
	 * Client side scripts that are evaluated immediately before animations are processed.
	 */
	pre_animation?: Molang[];
	parent_setup?: MolangNumber;
	scale?: MolangNumber;
	scalex?: MolangNumber;
	scaley?: MolangNumber;
	scalez?: MolangNumber;
}
/**
 * A collection of sound effect definition.
 */
export interface SoundEffects {
	/**
	 * A sound effect definition.
	 */
	[k: string]: string;
}
/**
 * The definition of how the spawn_egg icon looks like.
 */
export interface SpawnEgg {
	/**
	 * The basic color of the egg.
	 */
	base_color?: string;
	/**
	 * The colors of the dots on the egg.
	 */
	overlay_color?: string;
	/**
	 * The texture reference in item_texture.json
	 */
	texture?: string;
	/**
	 * The index of the texture.
	 */
	texture_index?: number;
}
/**
 * A collection of references to textures in the resourcepack.
 */
export interface Textures {
	/**
	 * A reference to a texture in the resourcepack.
	 */
	[k: string]: string;
}
/**
 * A client side entity definition.
 */
export interface ActorEntity1100 {
	format_version: FormatVersion;
	"minecraft:client_entity": ClientEntity2;
}
/**
 * The entity description for clientside rendering, animations and models.
 */
export interface ClientEntity2 {
	description: Description1;
}
/**
 * The entity description for clientside rendering, animations and models.
 */
export interface Description1 {
	animations?: Animations1;
	/**
	 * Whether or not attachables are enaboled.
	 */
	enable_attachables?: boolean;
	geometry?: Geometry1;
	/**
	 * UNDOCUMENTED.
	 */
	queryable_geometry?: string;
	/**
	 * Hides or shows the possible armor.
	 */
	hide_armor?: boolean;
	/**
	 * This determines if the item held by an entity should render fully lit up (if true), or depending on surrounding lighting.
	 */
	held_item_ignores_lighting?: boolean;
	/**
	 * Allows items held by mobs to be scaled by a factor greater than zero
	 */
	held_item_scale?: number;
	identifier: EntityIdentifier;
	materials?: Materials1;
	/**
	 * The minimum engine version to be used.
	 */
	min_engine_version?: string;
	particle_effects?: ParticleEffects1;
	particle_emitters?: ParticleEmitters1;
	/**
	 * A collection of Render controller definitions.
	 *
	 * @minItems 1
	 */
	render_controllers?: [
		(
			| string
			| {
					/**
					 * A render controller activate on conditional.
					 */
					[k: string]: string;
			  }
		),
		...(
			| string
			| {
					/**
					 * A render controller activate on conditional.
					 */
					[k: string]: string;
			  }
		)[]
	];
	scripts?: Scripts1;
	sound_effects?: SoundEffects1;
	spawn_egg?: SpawnEgg1;
	textures?: Textures1;
}
/**
 * These names are used by the animation controller JSON. Players can reference animations from the vanilla Minecraft Resource Pack or create their own. Custom animations should be in the animation folder at the root of the Resource Pack.
 */
export interface Animations1 {
	/**
	 * These names are used by the animation controller JSON. Players can reference animations from the vanilla Minecraft Resource Pack or create their own. Custom animations should be in the animation folder at the root of the Resource Pack.
	 */
	[k: string]: string;
}
/**
 * The reference to defined geometries in `<resource pack>/models/'.
 */
export interface Geometry1 {
	/**
	 * The reference to the geometry.
	 */
	[k: string]: string;
}
/**
 * A collection of material definitions.
 */
export interface Materials1 {
	[k: string]: Material;
}
/**
 * A collection of particle definitions.
 */
export interface ParticleEffects1 {
	/**
	 * Particle reference.
	 */
	[k: string]: string;
}
/**
 * A collection of particle emitters definitions.
 */
export interface ParticleEmitters1 {
	/**
	 * Particle emitter reference.
	 */
	[k: string]: string;
}
/**
 * The place where variables, and animations / controller to be run is specified.
 */
export interface Scripts1 {
	/**
	 * The array of items to animate.
	 *
	 * @minItems 1
	 */
	animate?: [string | AnimationControllerCondition, ...(string | AnimationControllerCondition)[]];
	/**
	 * Clientside molang variables that are to be evaluated during the creation of the entity.
	 *
	 * @minItems 1
	 */
	initialize?: [Molang, ...Molang[]];
	/**
	 * Clientside molang variables that are to be evaluated during the animation.
	 */
	pre_animation?: Molang[];
	hide_held_items?: MolangBoolean;
	parent_setup?: MolangNumber;
	scale?: MolangNumber;
	scalex?: MolangNumber;
	scaley?: MolangNumber;
	scalez?: MolangNumber;
	/**
	 * Bones and effects will still be updated if the entity is off screen if this expression returns anything other than 0.0.
	 */
	should_update_bones_and_effects_offscreen?: boolean | Molang;
	/**
	 * Effects will still be updated if the entity is off screen if this expression or `should_update_bones_and_effects_offscreen` returns anything other than 0.0.
	 */
	should_update_effects_offscreen?: boolean | Molang;
	variables?: Variables;
}
/**
 * A single animation or animation controller to run on condition.
 */
export interface AnimationControllerCondition {
	[k: string]: string | number;
}
/**
 *  A list of variables that need certain settings applied to them. Currently, for the client, only `public` is supported.
 */
export interface Variables {
	/**
	 *  If a variable is public, it can be read by other mobs. See the molang `->` operator for details.
	 */
	[k: string]: "public";
}
/**
 * A collection of sound effect definition.
 */
export interface SoundEffects1 {
	/**
	 * A sound effect definition.
	 */
	[k: string]: string;
}
/**
 * The definition of how the spawn_egg icon looks like.
 */
export interface SpawnEgg1 {
	/**
	 * The basic color of the egg.
	 */
	base_color?: string;
	/**
	 * The colors of the dots on the egg.
	 */
	overlay_color?: string;
	/**
	 * The texture reference in item_texture.json
	 */
	texture?: string;
	/**
	 * The index of the texture.
	 */
	texture_index?: number;
}
/**
 * A collection of references to textures in the resourcepack.
 */
export interface Textures1 {
	/**
	 * A reference to a texture in the resourcepack.
	 */
	[k: string]: string;
}
