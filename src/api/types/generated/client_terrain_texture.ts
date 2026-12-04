/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/textures/terrain_texture.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type Texture = string | Texture1;

/**
 * An collection of texture definitions.
 */
export interface ClientTerrainTexture {
	/**
	 * Sets the number of mipmap levels for reducing texture quality at varying distances. More mipmap levels means reduced texture quality at farther distances.
	 */
	num_mip_levels?: number;
	/**
	 * Adds buffer space to prevent textures from bleeding into each other.
	 */
	padding?: number;
	/**
	 * The name of your resource pack, which should match the name in this pack's manifest.
	 */
	resource_pack_name?: string;
	texture_data?: TextureData;
	texture_name?: "atlas.terrain";
}
/**
 * A JSON object with shortnames and texture data.
 */
export interface TextureData {
	[k: string]: TextureData1;
}
/**
 * Describes the texture, including properties like the path to the texture.
 */
export interface TextureData1 {
	textures?: Texture | Texture[];
}
/**
 * A collection of texture files.
 */
export interface Texture1 {
	/**
	 * The color to apply to the texture.
	 */
	overlay_color?: {
		[k: string]: unknown;
	};
	/**
	 * A texture file.
	 */
	path?: string;
	/**
	 * The tint color to be applied to the texture.
	 */
	tint_color?: string;
	/**
	 * The possible variations to use for this texture.
	 */
	variations?: Variantion[];
}
/**
 * One of the variations, specified along with a possible weight.
 */
export interface Variantion {
	/**
	 * A texture file.
	 */
	path: string;
	/**
	 * The weight of the texture.
	 */
	weight?: number;
}
