import type * as Generated from "./generated/client_attachable.ts";
import type * as GeneratedEntity from "./generated/client_entity.ts";

/**
 * An attachable description, for `format_version` 1.10.0 and later. Attachables use the same resource definition as
 * client entities, so `render_controllers`, `sound_effects` and `scripts` take the client entity's types: the
 * attachable schema only lists part of them.
 */
export type ClientAttachableDescription = Omit<Generated.Description1, "render_controllers" | "sound_effects" | "scripts"> & {
    render_controllers?: GeneratedEntity.Description1["render_controllers"];
    sound_effects?: GeneratedEntity.Description1["sound_effects"];
    scripts?: ClientAttachableScripts;
};
/** The `scripts` of an attachable description. */
export type ClientAttachableScripts = GeneratedEntity.Scripts1;
/** The `item` of an attachable: `{ item_identifier: molang_condition }`. */
export type ClientAttachableItem = Generated.Item1;
/** An attachable description in the legacy (`format_version` 1.8.0) format. */
export type ClientAttachableLegacyDescription = Generated.Description;

/**
 * An attachable file (`RP/attachables/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_attachable.ts`.
 */
export interface ClientAttachableStrict {
    format_version: Generated.FormatVersion;
    "minecraft:attachable": {
        description: ClientAttachableDescription;
    };
}
/** An attachable file in which `format_version` and any description field may be left out. */
export interface ClientAttachableLoose {
    format_version?: Generated.FormatVersion;
    "minecraft:attachable": {
        description: Partial<ClientAttachableDescription>;
    };
}
