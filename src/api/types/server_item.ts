import type * as Generated from "./generated/server_item.ts";
import type { ServerItemComponents } from "./server_item_components.ts";

/** An item's `description`: identifier and creative menu placement. */
export type ServerItemDescription = Generated.Description;
/** Where an item appears in the creative inventory and recipe book. */
export type ServerItemMenuCategory = Generated.MenuCategory;
/** A creative inventory category: `construction`, `equipment`, `items`, `nature` or `none`. */
export type ServerItemCategory = Generated.Category;

/**
 * An item file (`BP/items/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_item.ts`.
 */
export interface ServerItemStrict {
    format_version: Generated.FormatVersion;
    "minecraft:item": {
        description: ServerItemDescription;
        components: ServerItemComponents;
    };
}
/** An item file in which `format_version`, `description` and `components` may be left out. */
export interface ServerItemLoose {
    format_version?: Generated.FormatVersion;
    "minecraft:item": {
        description?: Partial<ServerItemDescription>;
        components?: ServerItemComponents;
    };
}
