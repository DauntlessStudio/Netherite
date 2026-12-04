/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/recipes/recipes.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * Recipe Tags
 */
export type Tags = string[];
/**
 * Unlock achievement
 */
export type Unlock =
	| {
			/**
			 * The context of the achievement to unlock
			 */
			context: string;
	  }
	| Item[];
export type Item =
	| {
			/**
			 * The item to unlock
			 */
			item: string;
			/**
			 * The data of the item to unlock
			 */
			data?: number;
	  }
	| {
			/**
			 * The item to unlock
			 */
			tag: string;
	  };
/**
 * Recipe item 1.12.0
 */
export type BaseTypesItem =
	| string
	| {
			item: string;
			data?: number;
			count?: number;
	  }
	| {
			/**
			 * The item to unlock
			 */
			tag: string;
	  };

/**
 * A recipe is a set of ingredients and a result that can be crafted using a crafting table, furnace, brewing stand, or stonecutter.
 */
export interface Recipe {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: string;
	"minecraft:recipe_furnace"?: FurnaceRecipe;
	"minecraft:recipe_brewing_container"?: BrewingRecipe1120;
	"minecraft:recipe_brewing_mix"?: TypesBrewingRecipe1120;
	"minecraft:recipe_shaped"?: ShapedRecipe;
	"minecraft:recipe_shapeless"?: ShapelessRecipe1120;
	"minecraft:recipe_smithing_transform"?: SmithingTransformRecipe1120;
}
/**
 * Represents a furnace recipe for a furnace.'Input` items will burn and transform into items specified in `output`..
 */
export interface FurnaceRecipe {
	description: Definition;
	tags?: Tags;
	/**
	 * Items used as input for the furnace recipe.
	 */
	input?: string;
	/**
	 * Items used as output for the furnace recipe.
	 */
	output?: string;
	unlock?: Unlock;
}
/**
 * Recipe definition 1.12.0
 */
export interface Definition {
	/**
	 * UNDOCUMENTED.
	 */
	identifier?: string;
}
/**
 * Represents a Potion Brewing Container Recipe..
 */
export interface BrewingRecipe1120 {
	description: Definition;
	tags?: Tags;
	unlock?: Unlock;
	/**
	 * Input potion used on the brewing stand.
	 */
	input?: string;
	/**
	 * Output potion from mixing the input potion with the reagent on the brewing stand.
	 */
	output?: string;
	/**
	 * Item used to mix with the input potion.
	 */
	reagent?: string;
}
/**
 * Represents a Potion Brewing Container Recipe..
 */
export interface TypesBrewingRecipe1120 {
	description: Definition;
	tags?: Tags;
	unlock?: Unlock;
	/**
	 * Input potion used on the brewing stand.
	 */
	input?: string;
	/**
	 * Output potion from mixing the input potion with the reagent on the brewing stand.
	 */
	output?: string;
	/**
	 * Item used to mix with the input potion.
	 */
	reagent?: string;
}
/**
 * Represents a shaped crafting recipe for a crafting table. The key used in the pattern may be any single character except the `space` character, which is reserved for empty slots in a recipe..
 */
export interface ShapedRecipe {
	description: Definition;
	tags: Tags;
	unlock?: Unlock;
	key?: Key;
	/**
	 * UNDOCUMENTED.
	 */
	group?: string;
	/**
	 * Characters that represent a pattern to be defined by keys.
	 *
	 * @minItems 1
	 * @maxItems 3
	 */
	pattern?: [string, ...string[]];
	/**
	 * Item used as output for the furnace recipe.
	 */
	priority?: number;
	/**
	 * When input items match the pattern then these items are the result.
	 */
	result?: BaseTypesItem | BaseTypesItem[];
	/**
	 * Used to automatically assume a symmetrical recipe should return the same resultUsed to automatically assume a symmetrical recipe should return the same result
	 */
	assume_symmetry?: boolean;
}
/**
 * Patten key character mapped to item names.
 */
export interface Key {
	[k: string]: BaseTypesItem;
}
/**
 * Represents a shapeless crafting recipe..
 */
export interface ShapelessRecipe1120 {
	description: Definition;
	tags?: Tags;
	unlock?: Unlock;
	/**
	 * Items used as input (without a shape) for the recipe.
	 */
	ingredients?: BaseTypesItem[];
	/**
	 * UNDOCUMENTED.
	 */
	group?: string;
	/**
	 * Item used as output for the furnace recipe.
	 */
	priority?: number;
	/**
	 * When input items match the pattern then these items are the result.
	 */
	result?: BaseTypesItem | BaseTypesItem[];
}
/**
 * Represents a smithing table crafting recipe..
 */
export interface SmithingTransformRecipe1120 {
	description: Definition;
	tags?: Tags;
	unlock?: Unlock;
	/**
	 * Item used as base for the smithing recipe.
	 */
	base?: BaseTypesItem | BaseTypesItem[];
	/**
	 * Item used as addition for the smithing recipe.
	 */
	addition?: BaseTypesItem | BaseTypesItem[];
	/**
	 * When input items match the pattern then these items are the result.
	 */
	result?: BaseTypesItem | BaseTypesItem[];
}
