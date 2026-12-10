import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type {
    ServerCraftingCategoryName,
    ServerCraftingGroupIdentifier,
    ServerCraftingItem,
    ServerCraftingItemCatalog,
} from "../types/index.ts";
import { mergeCraftingItemCatalogs } from "../../core/utils/composite_merge.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

type CatalogLoose = Partial<ServerCraftingItemCatalog>;

/**
 * Entries for the crafting item catalog, merged into `BP/item_catalog/crafting_item_catalog.json` together with the
 * project's and modules' `item_catalog/crafting_item_catalog.json` files. Categories merge by name, groups merge by
 * `group_identifier.name`, and duplicate items are dropped.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerCraftingItemCatalog()
 *     .addItems("equipment", ["$NAMESPACE:ruby_sword", "$NAMESPACE:ruby_axe"], {
 *         name: "$NAMESPACE:itemGroup.name.ruby_tools",
 *         icon: "$NAMESPACE:ruby_sword",
 *     })
 *     .addItems("items", ["$NAMESPACE:ruby"]);
 * ```
 */
export class MinecraftServerCraftingItemCatalog extends MinecraftWriteable<CatalogLoose, ServerCraftingItemCatalog> {
    public get Catalog(): CatalogLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return "";
    }

    constructor(obj: CatalogLoose = {}) {
        super(obj);
    }

    /**
     * Adds items to a category.
     * @param category The creative inventory category.
     * @param items Item or block identifiers, optionally with an aux value (`namespace:item:1`).
     * @param group A collapsible group to put the items in. Without it the items are added loose.
     */
    public addItems(category: ServerCraftingCategoryName, items: ServerCraftingItem[], group?: ServerCraftingGroupIdentifier): this {
        const addition: ServerCraftingItemCatalog = {
            format_version: this.minecraftObj.format_version ?? "$FORMATVERSION",
            "minecraft:crafting_items_catalog": {
                categories: [{ category_name: category, groups: [{ ...(group ? { group_identifier: group } : {}), items }] }],
            },
        };

        this.minecraftObj = this.minecraftObj["minecraft:crafting_items_catalog"]
            ? mergeCraftingItemCatalogs(this.minecraftObj as ServerCraftingItemCatalog, addition)
            : addition;

        return this;
    }

    protected override validate(): ServerCraftingItemCatalog {
        this.minecraftObj.format_version ??= "$FORMATVERSION";

        if (!this.minecraftObj["minecraft:crafting_items_catalog"]?.categories?.length) {
            throw new Error("Crafting item catalog needs at least one category, add items with addItems()");
        }

        return this.minecraftObj as ServerCraftingItemCatalog;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: "crafting_item_catalog",
            response: {
                name: "crafting_item_catalog",
                data: this.encode(),
            },
        };
    }
}
