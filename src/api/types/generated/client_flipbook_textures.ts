/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/textures/flipbook_textures.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * The file that specifies animated textures.
 */
export type ClientFlipbookTextures = FlipbookTexture[];

/**
 * A single flipbook texture.
 */
export interface FlipbookTexture {
	/**
	 * The index of the texture array inside the definition of that shortname.
	 */
	atlas_index?: number;
	/**
	 * The shortname defined in the terrain_texture JSON file.
	 */
	atlas_tile?: string;
	/**
	 * The variant of the block's texture array inside the shortname's block variation.
	 */
	atlas_tile_variant?: number;
	/**
	 * Whether or not Minecraft should interpolate between frames.
	 */
	blend_frames?: boolean;
	/**
	 * A texture file.
	 */
	flipbook_texture?: string;
	/**
	 * The order in which frame indices to display. Duplicate frames are allowed.
	 */
	frames?: number[];
	/**
	 * Sets the size of pixels.
	 */
	replicate?: number;
	/**
	 * The amount of ticks to wait between frames.
	 */
	ticks_per_frame?: number;
}
