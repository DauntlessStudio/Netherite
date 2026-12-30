import type * as Generated from "./generated/recipe.ts";

/** A recipe's `description`, holding its `identifier`. */
export type ServerRecipeDescription = Generated.Definition;
/** A recipe ingredient or result: an identifier, `{ item, data, count }`, or `{ tag }`. */
export type ServerRecipeItem = Generated.BaseTypesItem;
/** A recipe's `unlock`: a list of items or tags, or `{ context }` (such as `PlayerInWater`). */
export type ServerRecipeUnlock = Generated.Unlock;

/** The body of a `minecraft:recipe_shaped` recipe. */
export type ServerRecipeShapedData = Generated.ShapedRecipe;
/** The body of a `minecraft:recipe_shapeless` recipe. */
export type ServerRecipeShapelessData = Generated.ShapelessRecipe1120;
/** The body of a `minecraft:recipe_furnace` recipe. Netherite adds `priority`, which vanilla uses but the schema doesn't list. */
export type ServerRecipeFurnaceData = Generated.FurnaceRecipe & {
    /** Which recipe wins when several match the same input; lower values win. */
    priority?: number;
};
/** The body of a `minecraft:recipe_brewing_mix` recipe. */
export type ServerRecipeBrewingMixData = Generated.TypesBrewingRecipe1120;
/** The body of a `minecraft:recipe_brewing_container` recipe. */
export type ServerRecipeBrewingContainerData = Generated.BrewingRecipe1120;
/** The body of a `minecraft:recipe_smithing_transform` recipe. Netherite adds `template`, which vanilla uses but the schema doesn't list. */
export type ServerRecipeSmithingTransformData = Generated.SmithingTransformRecipe1120 & {
    /** The smithing template item. */
    template?: ServerRecipeItem;
};

/**
 * The body of a `minecraft:recipe_smithing_trim` recipe, which applies an armor trim. Typed by hand, because the schema
 * has no smithing trim recipe.
 */
export interface ServerRecipeSmithingTrimData {
    description: ServerRecipeDescription;
    /** The blocks that can use this recipe, such as `smithing_table`. */
    tags?: Generated.Tags;
    unlock?: ServerRecipeUnlock;
    /** The smithing template item, usually `{ tag: "minecraft:trim_templates" }`. */
    template?: ServerRecipeItem;
    /** The item to trim, usually `{ tag: "minecraft:trimmable_armors" }`. */
    base?: ServerRecipeItem;
    /** The trim material, usually `{ tag: "minecraft:trim_materials" }`. */
    addition?: ServerRecipeItem;
}

/** A shaped crafting recipe file. */
export interface ServerRecipeShaped {
    format_version: string;
    "minecraft:recipe_shaped": ServerRecipeShapedData;
}
/** A shapeless crafting recipe file. */
export interface ServerRecipeShapeless {
    format_version: string;
    "minecraft:recipe_shapeless": ServerRecipeShapelessData;
}
/** A furnace, smoker or campfire recipe file. */
export interface ServerRecipeFurnace {
    format_version: string;
    "minecraft:recipe_furnace": ServerRecipeFurnaceData;
}
/** A brewing stand recipe file that changes a potion's type. */
export interface ServerRecipeBrewingMix {
    format_version: string;
    "minecraft:recipe_brewing_mix": ServerRecipeBrewingMixData;
}
/** A brewing stand recipe file that changes a potion's container. */
export interface ServerRecipeBrewingContainer {
    format_version: string;
    "minecraft:recipe_brewing_container": ServerRecipeBrewingContainerData;
}
/** A smithing table recipe file. */
export interface ServerRecipeSmithingTransform {
    format_version: string;
    "minecraft:recipe_smithing_transform": ServerRecipeSmithingTransformData;
}

/** A smithing table recipe file that applies an armor trim. */
export interface ServerRecipeSmithingTrim {
    format_version: string;
    "minecraft:recipe_smithing_trim": ServerRecipeSmithingTrimData;
}

/**
 * A recipe file (`BP/recipes/*.json`) of one of the types `MinecraftServerRecipe` writes.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/recipe.ts`.
 */
export type ServerRecipe =
    | ServerRecipeShaped
    | ServerRecipeShapeless
    | ServerRecipeFurnace
    | ServerRecipeBrewingMix
    | ServerRecipeBrewingContainer
    | ServerRecipeSmithingTransform
    | ServerRecipeSmithingTrim;
