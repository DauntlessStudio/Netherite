import type * as Generated from "./generated/client_fog.ts";

/** The `distance` fog settings, per location of the camera (`air`, `water`, ...). */
export type ClientFogDistance = Generated.Distance;
/** The fog settings of one location: start, end, color and how the distance is measured. */
export type ClientFogDistanceSettings = Generated.DefaultFogSettings;
/** The `volumetric` fog settings. */
export type ClientFogVolumetric = Generated.Volumetric;

/**
 * A fog file (`RP/fogs/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_fog.ts`.
 */
export interface ClientFogStrict {
    format_version: string;
    "minecraft:fog_settings": Generated.FogSettings & { description: { identifier: string } };
}
/** A fog file in which `format_version` may be left out, and `description` in a `modify()` call. */
export interface ClientFogLoose {
    /** Defaults to the project's `format_version`. */
    format_version?: string;
    "minecraft:fog_settings": Omit<Generated.FogSettings, "description"> & { description?: { identifier: string } };
}
