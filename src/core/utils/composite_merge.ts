import type {
    ClientFlipbookTexture,
    ClientFlipbookTextures,
    ClientMaterials,
    ServerCraftingCategory,
    ServerCraftingGroup,
    ServerCraftingItem,
    ServerCraftingItemCatalog,
    Skins,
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
 * The material a `materials` key defines: `"glow:entity_alphatest"` and `"glow"` both define `glow`, the part after
 * `:` only names its parent. `version` is not a material and keeps its own key.
 */
function materialName(key: string): string {
    return key.split(":")[0];
}

/**
 * Merges two material files. A material defined in both is replaced by `source`'s definition rather than deep-merged,
 * so `+defines` lists from a module and the project are not concatenated. Materials are matched by name, ignoring the
 * `:parent` suffix, so `glow:entity_alphatest` in one file and `glow` or `glow:entity` in the other become a single
 * entry with `source`'s key and definition.
 */
export function mergeMaterials(target: ClientMaterials, source: ClientMaterials): ClientMaterials {
    const sourceEntries = Object.entries(source.materials ?? {});
    const sourceByName = new Map(sourceEntries.map(([key, value]) => [materialName(key), [key, value] as const]));
    const materials: Record<string, unknown> = {};

    // A replaced material keeps its position in target, so output order stays stable.
    for (const [key, value] of Object.entries(target.materials ?? {})) {
        const replacement = sourceByName.get(materialName(key));
        if (replacement) materials[replacement[0]] = replacement[1];
        else materials[key] = value;
    }
    for (const [key, value] of sourceEntries) {
        if (!(key in materials)) materials[key] = value;
    }

    return {
        ...target,
        ...source,
        materials: materials as ClientMaterials["materials"],
    };
}

/** The texture a flipbook entry animates, or undefined if the entry doesn't name one. */
function flipbookTarget(entry: ClientFlipbookTexture): string | undefined {
    if (entry.atlas_tile === undefined) return undefined;
    return JSON.stringify([entry.atlas_tile, entry.atlas_index ?? null, entry.atlas_tile_variant ?? null]);
}

/**
 * Merges two flipbook texture lists. Every entry is kept, except that an entry for the same texture (`atlas_tile`,
 * `atlas_index` and `atlas_tile_variant`) in both is replaced by `source`'s.
 */
export function mergeFlipbookTextures(target: ClientFlipbookTextures, source: ClientFlipbookTextures): ClientFlipbookTextures {
    const overridden = new Set(source.map(flipbookTarget).filter((key) => key !== undefined));
    return [...target.filter((entry) => !overridden.has(flipbookTarget(entry)!)), ...source];
}

/**
 * Merges two skin packs. Every skin is kept, except that a skin with the same `localization_name` in both is replaced
 * by `source`'s. Other fields from `source` win.
 */
export function mergeSkins(target: Skins, source: Skins): Skins {
    const overridden = new Set((source.skins ?? []).map((skin) => skin.localization_name).filter((name) => name !== undefined));

    return {
        ...target,
        ...source,
        skins: [...(target.skins ?? []).filter((skin) => !overridden.has(skin.localization_name)), ...(source.skins ?? [])],
    };
}
