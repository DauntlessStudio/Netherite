import type * as Generated from "./generated/client_flipbook_textures.ts";

/** An animated block texture: the texture file with the frames, and the `terrain_texture.json` entry it animates. */
export type ClientFlipbookTexture = Generated.FlipbookTexture & Required<Pick<Generated.FlipbookTexture, "flipbook_texture" | "atlas_tile">>;
/**
 * The flipbook texture list (`RP/textures/flipbook_textures.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_flipbook_textures.ts`.
 */
export type ClientFlipbookTextures = ClientFlipbookTexture[];
