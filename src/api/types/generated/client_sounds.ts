/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/sounds.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type Volume = number | [] | [number] | [number, number];
export type Pitch = number | [] | [number] | [number, number];
/**
 * A single sound event definition.
 */
export type SoundEvent =
	| string
	| {
			volume?: Volume;
			/**
			 * The sound event described in sound_definitions.json
			 */
			sound: string;
			pitch?: Pitch;
	  };

/**
 * Sound definitions.
 */
export interface ClientSounds {
	block_sounds?: BlockSounds;
	entity_sounds?: EntitySounds;
	individual_event_sounds?: IndividualEventSounds;
	interactive_sounds?: InteractiveSounds;
}
/**
 * Block sound definitions.
 */
export interface BlockSounds {
	[k: string]: BlockSound;
}
/**
 * A single block sound definition.
 */
export interface BlockSound {
	/**
	 * Specifying another block sound they should use sounds for if they do not define a sound themselves
	 */
	base?: string;
	volume?: Volume;
	pitch?: Pitch;
	events?: Events;
}
export interface Events {
	[k: string]: SoundEvent;
}
/**
 * Entity sounds definitions.
 */
export interface EntitySounds {
	defaults?: EntitySound;
	entities?: Entities;
}
/**
 * Entity sound definitions.
 */
export interface EntitySound {
	volume?: Volume;
	pitch?: Pitch;
	events?: Events1;
	variants?: Variants;
}
export interface Events1 {
	[k: string]: SoundEvent;
}
/**
 * Defines sound variants based on the runtime entity
 */
export interface Variants {
	/**
	 * Key returning the enum string for variants, can use any Molang expression resulting in a string.
	 */
	key?: string;
	map?: Map;
}
/**
 * Contains key-value pairs of a variant identifier and the sound events it overrides
 */
export interface Map {
	[k: string]: {
		volume?: Volume;
		pitch?: Pitch;
		events?: Events2;
	};
}
export interface Events2 {
	[k: string]: SoundEvent;
}
/**
 * Entities definitions.
 */
export interface Entities {
	[k: string]: EntitySound;
}
/**
 * Individual event sounds definitions.
 */
export interface IndividualEventSounds {
	events?: Events3;
}
/**
 * Events.
 */
export interface Events3 {
	[k: string]: SoundEvent;
}
/**
 * Interactive sounds definitions.
 */
export interface InteractiveSounds {
	block_sounds?: BlockSounds1;
	entity_sounds?: EntitySounds1;
}
/**
 * Block sound definitions.
 */
export interface BlockSounds1 {
	[k: string]: BlockSound1;
}
/**
 * A single block sound definition.
 */
export interface BlockSound1 {
	volume?: Volume;
	pitch?: Pitch;
	events?: Events4;
}
export interface Events4 {
	/**
	 * A single sound event definition.
	 */
	[k: string]:
		| string
		| {
				volume?: Volume;
				/**
				 * The sound event described in sound_definitions.json
				 */
				sound?: string;
				pitch?: Pitch;
		  };
}
/**
 * Entity sound definitions.
 */
export interface EntitySounds1 {
	defaults?: Defaults;
	entities?: EntitesSounds;
}
/**
 * Default sound definitions.
 */
export interface Defaults {
	volume?: Volume;
	pitch?: Pitch;
	[k: string]: EntitySounds2 | Volume | Pitch | undefined;
}
export interface EntitySounds2 {
	events?: EntityEvents;
}
export interface EntityEvents {
	[k: string]: EntityEvent;
}
/**
 * A single entity event.
 */
export interface EntityEvent {
	[k: string]: string;
}
/**
 * Entities sound definitions.
 */
export interface EntitesSounds {
	[k: string]: EntitySounds3;
}
export interface EntitySounds3 {
	volume?: Volume;
	pitch?: Pitch;
	events?: EntityEvents1;
}
export interface EntityEvents1 {
	[k: string]: EntityEvent1;
}
/**
 * A single entity event.
 */
export interface EntityEvent1 {
	[k: string]: string;
}
