import type * as Generated from "./generated/materials.ts";

/**
 * A material file such as `RP/materials/entity.material`.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/materials.ts`.
 */
export type ClientMaterials = Generated.Materials;
/**
 * A single material definition. Keys in `materials` are `name` or `name:parent`, where `parent` is the material it
 * inherits from (for example `my_entity:entity_alphatest`).
 */
export type ClientMaterialDefinition = Generated.MaterialDefinitions;
/** A shader `#define` that a material can add with `defines`, `+defines` or remove with `-defines`. */
export type ClientMaterialDefine = Generated.Defines[number];
