import type * as Generated from "./generated/client_terrain_texture.ts";

/**
 * A texture object with a path and tint/overlay colors or weighted variations. The schema types `overlay_color` as an
 * object, but it is a hex color string such as `#79c05a`.
 */
export type TerrainTexture = Omit<Generated.Texture1, "overlay_color"> & { overlay_color?: string };
/** A texture: a path, or a {@link TerrainTexture} object. */
export type ClientTerrainTextureEntry = string | TerrainTexture;
/** A single `texture_data` entry. Netherite adds `quad`, which vanilla uses but the schema doesn't list. */
export type TerrainTextureData = Omit<Generated.TextureData1, "textures"> & {
    /** Set to `1` for flowing liquid textures, which are rendered as quads. */
    quad?: number;
    textures?: ClientTerrainTextureEntry | ClientTerrainTextureEntry[];
};
/** The `texture_data` object, keyed by short texture name. */
export type ClientTerrainTextureDataMap = { [name: string]: TerrainTextureData };
/** A weighted texture variation. */
export type ClientTerrainTextureVariation = Generated.Variantion;
/**
 * The terrain texture atlas (`RP/textures/terrain_texture.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_terrain_texture.ts`.
 */
export type ClientTerrainTexture = Omit<Required<Generated.ClientTerrainTexture>, "texture_data"> & {
    texture_data: ClientTerrainTextureDataMap;
};
