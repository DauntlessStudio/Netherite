/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/sounds/sound_definitions.json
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
 * The filepath to the sound, starts with `sounds/'.
 */
export type SoundFilepathSchema = string;

/**
 * The collection of sound definitions this resourcepack has defined.
 */
export interface ClientSoundDefinitions {
	format_version?: FormatVersion;
	sound_definitions?: SoundDefinitions;
	/**
	 * UNDOCUMENTED: use legacy Maximum distance.
	 */
	__use_legacy_max_distance?: "true" | "false";
}
/**
 * UNDOCUMENTED: sound definitions.
 */
export interface SoundDefinitions {
	[k: string]: Sound;
}
export interface Sound {
	/**
	 * Whenever or not use legacy distance checking.
	 */
	__use_legacy_max_distance?: "true" | "false";
	/**
	 * The category this sound belongs to, for the user to control the volume on.
	 */
	category?: "ambient" | "block" | "music" | "weather" | "ui" | "bucket" | "neutral" | "player" | "hostile" | "record" | "bottle";
	/**
	 * The collection of sounds minecraft can choice from.
	 */
	sounds: (SoundFilepathSchema | Sounds)[];
	/**
	 * UNDOCUMENTED.
	 */
	max_distance?: number | null;
	/**
	 * UNDOCUMENTED.
	 */
	min_distance?: number | null;
	/**
	 * UNDOCUMENTED.
	 */
	subtitle?: string;
}
/**
 * A collection of sounds to choice from.
 */
export interface Sounds {
	/**
	 * UNDOCUMENTED.
	 */
	is3D?: boolean;
	/**
	 * The pitch of the audio, 1 is nomial.
	 */
	pitch?: number;
	/**
	 * The volume of the audio, 1 is nomial.
	 */
	volume?: number;
	/**
	 * If marked true then minecraft will stream the audio.
	 */
	stream?: boolean;
	name: SoundFilepathSchema;
	/**
	 * UNDOCUMENTED.
	 */
	weight?: number;
	/**
	 * Allows streamed ordinary sound events to play independent simultaneous instances.
	 */
	allow_concurrent_streaming?: boolean;
}
