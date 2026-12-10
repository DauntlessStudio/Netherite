import type * as Generated from "./generated/server_block.ts";
import type { BlockComponents } from "./server_block_components.ts";

/** A block's `description`: identifier, creative menu placement, states and traits. */
export type ServerBlockDescription = Generated.BlockDescription;
/** Where a block appears in the creative inventory and recipe book. */
export type ServerBlockMenuCategory = Generated.MenuCategory;
/** The `states` of a block, keyed by state name. */
export type ServerBlockStates = Generated.States;
/** The `traits` of a block, such as `minecraft:placement_direction`. */
export type ServerBlockTraits = Generated.Traits;
/** A permutation: components applied while `condition` is true. */
export type ServerBlockPermutation = Generated.Permutation;

/**
 * A block file (`BP/blocks/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_block.ts`.
 */
export interface ServerBlockStrict {
    format_version: Generated.FormatVersion;
    "minecraft:block": {
        description: ServerBlockDescription;
        components: BlockComponents;
        permutations?: ServerBlockPermutation[];
    };
}
/** A block file in which `format_version` and any part of `minecraft:block` may be left out. */
export interface ServerBlockLoose {
    format_version?: Generated.FormatVersion;
    "minecraft:block"?: {
        description?: Partial<ServerBlockDescription>;
        components?: BlockComponents;
        permutations?: ServerBlockPermutation[];
    };
}
