/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/blocks.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
export type Texture =
	| string
	| {
			down?: string;
			up?: string;
			side?: string;
			south?: string;
			north?: string;
			west?: string;
			east?: string;
	  };

/**
 * The minecraft block definition file.
 */
export interface ClientBlocks {
	format_version?: FormatVersion | [number, number, number, ...number[]];
	[k: string]: Block | (FormatVersion | [number, number, number, ...number[]]) | undefined;
}
/**
 * Block texture definition.
 */
export interface Block {
	/**
	 * Specifies the gamma brightness level to apply to the block texture.
	 */
	brightness_gamma?: number;
	carried_textures?: Texture;
	/**
	 * Marks if this block is isotropic or not, or which side are.
	 */
	isotropic?:
		| boolean
		| {
				down?: boolean;
				up?: boolean;
				side?: boolean;
				south?: boolean;
				north?: boolean;
				west?: boolean;
				east?: boolean;
		  };
	/**
	 * The sound definition of this block.
	 */
	sound?: string;
	textures?: Texture;
}
