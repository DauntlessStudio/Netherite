/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/animations/animations.json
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
 * The event or commands to execute.
 */
export type Commands = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;

/**
 * An animation definition for an entity.
 */
export interface ServerAnimation {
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
 * A single animation definition for an entity.
 */
export interface Animation {
	/**
	 * The time in seconds this animation will last.
	 */
	animation_length?: number;
	/**
	 * If set to true, this animation will loop (as long as it remains active).
	 */
	loop?: boolean;
	timeline?: Timeline;
	anim_time_update?: MolangNumber;
}
/**
 * A timeline specification, where property names are timestamps.
 */
export interface Timeline {
	[k: string]: Commands | Commands[];
}
