import type * as Generated from "./generated/server_feature.ts";

type VersionDependent = "minecraft:scatter_feature" | "minecraft:single_block_feature" | "minecraft:snap_to_surface_feature";

/**
 * A feature file (`BP/features/*.json`), as written to the pack: `format_version` and exactly one feature type.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_feature.ts`.
 *
 * The schema describes the properties of some features per `format_version`, which TypeScript can't check against a
 * version string, so those features accept the properties of every version.
 */
export type ServerFeatureStrict = Pick<Generated.ServerFeature, Exclude<keyof Generated.ServerFeature, VersionDependent>> & {
    "minecraft:scatter_feature"?: Generated.ScatterFeature;
    "minecraft:single_block_feature"?: Generated.SingleBlockFeature;
    "minecraft:snap_to_surface_feature"?: Generated.SnapToSurfaceFeature;
};
/** A feature file in which `format_version` may be left out (defaults to the project's). */
export type ServerFeatureLoose = Partial<ServerFeatureStrict>;
/** The feature types, such as `minecraft:ore_feature`. */
export type ServerFeatureType = Exclude<keyof ServerFeatureStrict, "format_version">;
/** A block: an identifier, or `{ name, states }`. */
export type ServerFeatureBlock = Generated.BlockReference;
