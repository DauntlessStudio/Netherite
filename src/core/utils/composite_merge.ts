import type {
    ClientMaterials,
    ServerCraftingCategory,
    ServerCraftingGroup,
    ServerCraftingItem,
    ServerCraftingItemCatalog,
} from "../../api/types/index.ts";

const CATALOG_KEY = "minecraft:crafting_items_catalog";

function itemName(item: ServerCraftingItem): string {
    return typeof item === "string" ? item : item.name;
}

function mergeItems(target: ServerCraftingItem[], source: ServerCraftingItem[]): ServerCraftingItem[] {
    const seen = new Set(target.map(itemName));
    return [...target, ...source.filter((item) => !seen.has(itemName(item)))];
}

function mergeGroups(target: ServerCraftingGroup[], source: ServerCraftingGroup[]): ServerCraftingGroup[] {
    const result = target.map((group) => ({ ...group, items: [...group.items] }));

    for (const group of source) {
        const name = group.group_identifier?.name;
        const existing = name !== undefined ? result.find((candidate) => candidate.group_identifier?.name === name) : undefined;

        if (existing) {
            // Later sources win for the icon, items are combined without duplicates.
            existing.group_identifier = { ...existing.group_identifier, ...group.group_identifier! };
            existing.items = mergeItems(existing.items, group.items);
        } else if (name === undefined) {
            // Loose items: merge into the existing loose group if there is one.
            const loose = result.find((candidate) => candidate.group_identifier === undefined);
            if (loose) loose.items = mergeItems(loose.items, group.items);
            else result.push({ ...group, items: [...group.items] });
        } else {
            result.push({ ...group, items: [...group.items] });
        }
    }

    return result;
}

/**
 * Merges two crafting item catalogs. Categories are matched by `category_name` and groups by `group_identifier.name`
 * (as the game itself merges same-named groups), and items are de-duplicated by identifier, so the same entry coming
 * from a module and the project appears once. Values from `source` win for scalar fields such as `format_version`.
 */
export function mergeCraftingItemCatalogs(target: ServerCraftingItemCatalog, source: ServerCraftingItemCatalog): ServerCraftingItemCatalog {
    const categories: ServerCraftingCategory[] = (target[CATALOG_KEY]?.categories ?? []).map((category) => ({
        ...category,
        groups: mergeGroups([], category.groups),
    }));

    for (const category of source[CATALOG_KEY]?.categories ?? []) {
        const existing = categories.find((candidate) => candidate.category_name === category.category_name);
        if (existing) existing.groups = mergeGroups(existing.groups, category.groups);
        else categories.push({ ...category, groups: mergeGroups([], category.groups) });
    }

    return {
        ...target,
        ...source,
        [CATALOG_KEY]: { categories: categories as ServerCraftingItemCatalog[typeof CATALOG_KEY]["categories"] },
    };
}

/**
 * Merges two material files. A material defined in both is replaced by `source`'s definition rather than deep-merged,
 * so `+defines` lists from a module and the project are not concatenated.
 */
export function mergeMaterials(target: ClientMaterials, source: ClientMaterials): ClientMaterials {
    return {
        ...target,
        ...source,
        materials: { ...target.materials, ...source.materials },
    };
}
