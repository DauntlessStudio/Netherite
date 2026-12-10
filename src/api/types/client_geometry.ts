import type * as Generated from "./generated/client_geometry.ts";
import type { Optional } from "./open.ts";

/** A geometry model in the `minecraft:geometry` list. */
export type ClientGeometryModel = Generated.Model;
/** A model's `description`: identifier, texture size and visible bounds. */
export type ClientGeometryDescription = Generated.Description;
/** A bone of a geometry model. */
export type ClientGeometryBone = NonNullable<Generated.Model["bones"]>[number];
/** A cube of a bone. */
export type ClientGeometryCube = NonNullable<ClientGeometryBone["cubes"]>[number];
/** The UV of a single cube face. */
export type ClientGeometryUVFace = Generated.DirectionUv;
/** A locator of a bone: an `[x, y, z]` offset, or an offset and rotation. */
export type ClientGeometryLocator = NonNullable<ClientGeometryBone["locators"]>[string];
/** A bone's polygon mesh, used instead of cubes. */
export type ClientGeometryPolyMesh = NonNullable<ClientGeometryBone["poly_mesh"]>;
/** A texture mesh of a bone. */
export type ClientGeometryTextureMesh = NonNullable<ClientGeometryBone["texture_meshes"]>[number];
/** How an item model is placed in each display context (`gui`, `firstperson_righthand`, `ground`, ...). */
export type ClientGeometryItemDisplayTransforms = Generated.ItemDisplayTransforms;
/** A single item display transform. */
export type ClientGeometryDisplayTransform = Generated.DisplayTransform;

/**
 * A geometry file in the current format (`format_version` 1.12.0 and later), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_geometry.ts`.
 */
export type ClientGeometryModern = Generated.ClientGeometry;
/** A current-format geometry file in which `format_version` and each model's description fields may be left out. */
export type ClientGeometryModernLoose = Optional<Omit<Generated.ClientGeometry, "minecraft:geometry">, "format_version"> & {
    "minecraft:geometry": (Omit<Generated.Model, "description"> & { description: Partial<Generated.Description> })[];
};

/** A bone in the legacy (`format_version` 1.8.0) geometry format, which can also be hidden with `neverRender`. */
export type ClientGeometryLegacyBone = ClientGeometryBone & { neverRender?: boolean };
/**
 * A model in the legacy (`format_version` 1.8.0) geometry format. The community schemas don't cover this format, so
 * it is defined here.
 */
export interface ClientGeometryLegacyModel {
    texturewidth?: number;
    textureheight?: number;
    visible_bounds_width?: number;
    visible_bounds_height?: number;
    visible_bounds_offset?: [number, number, number];
    bones: ClientGeometryLegacyBone[];
}
/**
 * A geometry file in the legacy (`format_version` 1.8.0) format: each model is a `geometry.<name>` key, which may
 * name a parent model to inherit from (`geometry.<name>:geometry.<parent>`).
 */
export interface ClientGeometryLegacy {
    format_version: "1.8.0";
    [key: `geometry.${string}`]: ClientGeometryLegacyModel;
}
/** A legacy geometry file in which `format_version` may be left out. */
export interface ClientGeometryLegacyLoose {
    format_version?: "1.8.0";
    [key: `geometry.${string}`]: ClientGeometryLegacyModel;
}

/** A geometry file in either format, as written to the pack. */
export type ClientGeometryStrict = ClientGeometryModern | ClientGeometryLegacy;
/** A geometry file in either format, in which `format_version` may be left out. */
export type ClientGeometryLoose = ClientGeometryModernLoose | ClientGeometryLegacyLoose;
