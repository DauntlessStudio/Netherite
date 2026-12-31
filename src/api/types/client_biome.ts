import type * as Generated from "./generated/client_biome.ts";

/** The `components` of a client biome: fog, water, sky and foliage colors, music and Vibrant Visuals settings. */
export type ClientBiomeComponents = Generated.Components;

/**
 * A client biome file (`RP/biomes/*.client_biome.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_biome.ts`.
 */
export type ClientBiomeStrict = Generated.ClientBiome;
/** A client biome file in which `format_version` and `components` may be left out, and `description` in a `modify()` call. */
export interface ClientBiomeLoose {
    /** Defaults to the project's `format_version`. */
    format_version?: string;
    "minecraft:client_biome": Partial<Generated.ClientBiomeDefinitions>;
}
