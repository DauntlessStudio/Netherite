import type * as Generated from "./generated/manifest.ts";

/**
 * A pack manifest of any format version (1, 2 or 3).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/manifest.ts`.
 */
export type Manifest = Generated.Manifest;
/** A `format_version: 1` manifest, used by skin packs. */
export type ManifestV1 = Generated.ManifestV1Schema;
/** A `format_version: 2` manifest, which Netherite generates for behavior, resource and world packs. */
export type ManifestV2 = Generated.ManifestV2Schema;
/** A `format_version: 3` manifest. */
export type ManifestV3 = Generated.ManifestV3Schema;
/** A `[major, minor, patch]` version as used in manifests. */
export type ManifestVersion = Generated.VersionNumbering;
