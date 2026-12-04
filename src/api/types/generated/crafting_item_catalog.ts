/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/item_catalog/crafting_item_catalog.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;

/**
 * Used to define the creative inventory/recipe book
 */
export interface CraftingItemCatalog {
	format_version: FormatVersion;
	"minecraft:crafting_items_catalog": CraftingItemsCatalog;
}
export interface CraftingItemsCatalog {
	/**
	 * @minItems 1
	 */
	categories: [Category, ...Category[]];
}
/**
 * You can add new items to the existing categories.
 */
export interface Category {
	/**
	 * Determines which category this block/item will be placed under in the inventory and crafting table container screens.
	 */
	category_name: "construction" | "equipment" | "items" | "nature";
	/**
	 * Defines a new group which will be added to the category you specify at the end of all existing items/groups.
	 */
	groups: Group[];
}
/**
 * Represents a group of items. A group can be collapsible if it is provided with a group identifier, or added a set of loose items without an icon.
 */
export interface Group {
	group_identifier?: GroupIdentifier;
	/**
	 * List of items to be added
	 */
	items: (
		| string
		| {
				/**
				 * You can optionally provide an aux value for items that use it at the end. Example: namespace:my_item:1
				 */
				name: string;
		  }
	)[];
}
/**
 * Optional field to give an icon and name to a group. Otherwise the items are added as loose items. If there are two groups with the same name within a category, they will merge.
 */
export interface GroupIdentifier {
	/**
	 * The item or block that represents the group.
	 */
	icon?: string;
	/**
	 * The localization string that is display when you hover over your group name. The localization string needs to include the namespace.
	 */
	name: string;
}
