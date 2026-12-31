/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/textures/texture_set.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * This is an RGB 3-channel image (defaults to uniform alpha of 1.0), or an RGBA 4-channel image, or a 4 value array for a uniform color with alpha.
 */
export type Color = FileName | Rgba;
export type FileName = string;
export type Rgba = string | [number, number, number, number, ...number[]];
/**
 * 1-channel layer image or a single value in this JSON file for a uniform heightmap. This layer and the "normal" layer should not both be defined at the same time.
 */
export type Heightmap = FileName | number;
/**
 * This is a 3-channel image (or 4-channel where the 4th channel is ignored) or a 3-value array for a uniform MER. RGB images map Red to Metalness, Green to Emissive, and Blue to Roughness.
 */
export type MetalnessEmissiveRoughness = FileName | Rgb;
export type Rgb = string | [number, number, number, ...number[]];
/**
 * This is a 4-channel image or a 4-value array for a uniform MERS. RGBA images map Red to Metalness, Green to Emissive, Blue to Roughness and Alpha to Subsurface.
 */
export type MetalnessEmissiveRoughnessSubsurface = FileName | Rgba;
export type NormalMap = string;

export interface ClientTextureSet {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: "1.16.100" | "1.21.30";
	"minecraft:texture_set": TextureSet;
}
/**
 * Texture Sets are used to define multiple PBR layers for a texture resource.
 */
export interface TextureSet {
	color: Color;
	heightmap?: Heightmap;
	metalness_emissive_roughness?: MetalnessEmissiveRoughness;
	metalness_emissive_roughness_subsurface?: MetalnessEmissiveRoughnessSubsurface;
	normal?: NormalMap;
}
