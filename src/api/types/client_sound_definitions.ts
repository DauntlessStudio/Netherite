import type * as Generated from "./generated/client_sound_definitions.ts";

/**
 * The sound definition file (`RP/sounds/sound_definitions.json`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_sound_definitions.ts`.
 */
export type ClientSoundDefinitions = Generated.ClientSoundDefinitions;
/** The `sound_definitions` object, keyed by sound name. */
export type ClientSoundDefinitionMap = Generated.SoundDefinitions;
/** A single sound definition. */
export type ClientSoundDefinition = Generated.Sound;
/** A sound category, such as `hostile` or `music`. */
export type ClientSoundCategory = NonNullable<Generated.Sound["category"]>;
/** A sound file entry: a path, or `{ name, volume, pitch, stream, ... }`. */
export type ClientSoundFile = Generated.Sound["sounds"][number];
