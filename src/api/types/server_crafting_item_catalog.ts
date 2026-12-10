import type * as Generated from "./generated/crafting_item_catalog.ts";

/**
 * The crafting item catalog (`BP/item_catalog/crafting_item_catalog.json`), which places items and blocks in the
 * creative inventory and recipe book.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/crafting_item_catalog.ts`.
 */
export type ServerCraftingItemCatalog = Generated.CraftingItemCatalog;
/** A creative inventory category: `construction`, `equipment`, `items` or `nature`. */
export type ServerCraftingCategoryName = Generated.Category["category_name"];
export type ServerCraftingCategory = Generated.Category;
/** A group of items. With a `group_identifier` it is collapsible; without one its items are added loose. */
export type ServerCraftingGroup = Generated.Group;
export type ServerCraftingGroupIdentifier = Generated.GroupIdentifier;
/** An item or block identifier, optionally with an aux value (`namespace:item:1`), or `{ name }`. */
export type ServerCraftingItem = Generated.Group["items"][number];
