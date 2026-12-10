import type * as Generated from "./generated/client_item_texture.ts";

/**
 * A texture object with a path and tint/overlay colors or weighted variations. The schema types `overlay_color` as an
 * object, but it is a hex color string such as `#79c05a`.
 */
export type ClientItemTextureObject = Omit<Generated.Texture1, "overlay_color"> & { overlay_color?: string };
/** A texture: a path, or a {@link ClientItemTextureObject}. */
export type ClientItemTextureEntry = string | ClientItemTextureObject;
/** A single `texture_data` entry. */
export type ClientItemTextureData = Omit<Generated.TextureData1, "textures"> & {
    textures?: ClientItemTextureEntry | ClientItemTextureEntry[];
};
/** The `texture_data` object, keyed by short texture name. */
export type ClientItemTextureDataMap = { [name: string]: ClientItemTextureData };
/** A weighted texture variation. */
export type ClientItemTextureVariation = Generated.Variantion;
/**
 * The item texture atlas (`RP/textures/item_texture.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_item_texture.ts`.
 */
export type ClientItemTexture = Omit<Required<Generated.ClientItemTexture>, "texture_data"> & {
    texture_data: ClientItemTextureDataMap;
};
