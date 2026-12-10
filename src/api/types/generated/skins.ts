/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/skinpacks/skins.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * Skin pack definition.
 */
export interface Skins {
	/**
	 * The name of the pack as an identifier, they must be the same as the name of pack without spaces.
	 */
	serialize_name: string;
	/**
	 * The key in the language file to use to display text.
	 */
	localization_name: string;
	/**
	 * An array of item.
	 */
	skins: Skin[];
}
/**
 * A single skin definition.
 */
export interface Skin {
	/**
	 * The key in the language file to use to display text.
	 */
	localization_name: string;
	/**
	 * The type of geometry to use.
	 */
	geometry: string;
	/**
	 * The filename of the skin.
	 */
	texture: {
		[k: string]: unknown;
	};
	/**
	 * The type of skin.
	 */
	type: "free" | "paid";
}
