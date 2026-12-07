import type * as Generated from "./generated/client_sounds.ts";

/**
 * The sound event file (`RP/sounds.json`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_sounds.ts`. Netherite adds
 * `individual_named_sounds`, which the schema doesn't list.
 */
export type ClientSounds = Generated.ClientSounds & {
    /** Sounds played by name, keyed by sound name. */
    individual_named_sounds?: { sounds?: { [name: string]: ClientSoundEvent } };
};
/** A sound event: a `sound_definitions.json` name, or `{ sound, volume, pitch }`. */
export type ClientSoundEvent = Generated.SoundEvent;
/** A volume: a number, or a `[min, max]` range. */
export type ClientSoundVolume = Generated.Volume;
/** A pitch: a number, or a `[min, max]` range. */
export type ClientSoundPitch = Generated.Pitch;
/** The `block_sounds` object, keyed by block sound name. */
export type ClientBlockSounds = Generated.BlockSounds;
/** A block sound set. */
export type ClientBlockSound = Generated.BlockSound;
/** The `entity_sounds` object. */
export type ClientEntitySounds = Generated.EntitySounds;
/** An entity's sound set. */
export type ClientEntitySound = Generated.EntitySound;
/** The `individual_event_sounds` object. */
export type ClientIndividualEventSounds = Generated.IndividualEventSounds;
/** The `interactive_sounds` object. */
export type ClientInteractiveSounds = Generated.InteractiveSounds;
