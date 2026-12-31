import type * as Generated from "./generated/client_texture_set.ts";

/** The layers of a texture set: texture file names next to the texture set, or uniform values. */
export type ClientTextureSetLayers = Generated.TextureSet;

/**
 * A texture set file (`RP/textures/*.texture_set.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_texture_set.ts`.
 */
export interface ClientTextureSetStrict {
    format_version: string;
    "minecraft:texture_set": ClientTextureSetLayers;
}
/** A texture set file in which `format_version` may be left out (defaults to `1.21.30`). */
export interface ClientTextureSetLoose {
    format_version?: string;
    "minecraft:texture_set": Partial<ClientTextureSetLayers>;
}
