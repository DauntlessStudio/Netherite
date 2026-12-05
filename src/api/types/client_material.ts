import type * as Generated from "./generated/materials.ts";
import type { Open, OpenString } from "./open.ts";

/**
 * A single material definition.
 *
 * Material files are largely undocumented, so this type is deliberately open: the values the schema knows about
 * (defines, states, blend modes, ...) autocomplete, but any other string is accepted, as are properties the schema
 * doesn't list. Generated from the community Bedrock schemas, see `src/api/types/generated/materials.ts`.
 */
export type ClientMaterialDefinition = Open<Generated.MaterialDefinitions>;

/** A shader `#define` that a material can set with `defines`/`+defines` or remove with `-defines`. */
export type ClientMaterialDefine = OpenString<Generated.Defines[number]>;

/** A render state that a material can set with `states`/`+states` or remove with `-states`. */
export type ClientMaterialState = OpenString<Generated.States[number]>;

/**
 * A material file such as `RP/materials/entity.material`.
 *
 * Keys in `materials` other than `version` are `name` or `name:parent`, where `parent` is the material it inherits
 * from (for example `my_entity:entity_alphatest`).
 */
export interface ClientMaterials {
    materials: {
        version: OpenString<"1.0.0">;
        [material: string]: ClientMaterialDefinition | string | undefined;
    };
}
