import type * as Generated from "./generated/client_entity.ts";

/** A client entity description, for `format_version` 1.10.0 and later. */
export type ClientEntityDescription = Generated.Description1;
/** The `scripts` of a client entity description. */
export type ClientEntityScripts = Generated.Scripts1;
/** A `render_controllers` entry: an identifier, or `{ identifier: molang_condition }`. */
export type ClientEntityRenderController = NonNullable<Generated.Description1["render_controllers"]>[number];
/** An `animate` entry: an animation short name, or `{ short_name: molang_condition }`. */
export type ClientEntityAnimate = NonNullable<Generated.Scripts1["animate"]>[number];
/** The spawn egg of a client entity: base and overlay colors, or a texture. */
export type ClientEntitySpawnEgg = Generated.SpawnEgg1;
/** A client entity description in the legacy (`format_version` 1.8.0) format, which also has `animation_controllers`. */
export type ClientEntityLegacyDescription = Generated.Description;

/**
 * A client entity file (`RP/entity/*.entity.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_entity.ts`.
 */
export type ClientEntityStrict = Generated.ActorEntity1100;
/** A client entity file in which `format_version` and any description field may be left out. */
export interface ClientEntityLoose {
    format_version?: Generated.FormatVersion;
    "minecraft:client_entity": {
        description: Partial<ClientEntityDescription>;
    };
}
