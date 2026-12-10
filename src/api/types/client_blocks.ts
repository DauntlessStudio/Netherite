import type * as Generated from "./generated/client_blocks.ts";

/**
 * A single block's client definition. Netherite adds `ambient_occlusion_exponent`, which vanilla uses but the schema
 * doesn't list.
 */
export type ClientBlock = Generated.Block & {
    /** How strongly ambient occlusion darkens the block. */
    ambient_occlusion_exponent?: number;
};
/** A block texture: one short texture name for every face, or one per face (`up`, `down`, `side`, `north`, ...). */
export type ClientBlockTextures = Generated.Texture;
/**
 * The client block definitions (`RP/blocks.json`), keyed by block identifier, plus an optional `format_version`.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_blocks.ts`.
 */
export type ClientBlocks = {
    format_version?: Generated.ClientBlocks["format_version"];
    [identifier: string]: ClientBlock | Generated.ClientBlocks["format_version"];
};
