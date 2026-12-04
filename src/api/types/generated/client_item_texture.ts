/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/textures/item_texture.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type Texture = string | Texture1;

/**
 * UNDOCUMENTED.
 */
export interface ClientItemTexture {
	/**
	 * UNDOCUMENTED.
	 */
	resource_pack_name?: string;
	texture_data?: TextureData;
	texture_name?: "atlas.items";
}
/**
 * UNDOCUMENTED.
 */
export interface TextureData {
	[k: string]: TextureData1;
}
/**
 * UNDOCUMENTED.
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
	 * UNDOCUMENTED.
	 */
	tint_color?: string;
	/**
	 * UNDOCUMENTED.
	 */
	variations?: Variantion[];
}
/**
 * UNDOCUMENTED.
 */
export interface Variantion {
	/**
	 * A texture file.
	 */
	path: string;
	/**
	 * UNDOCUMENTED.
	 */
	weight?: number;
}
