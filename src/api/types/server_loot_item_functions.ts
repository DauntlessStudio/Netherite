import type * as Generated from "./generated/loot_table.ts";

/**
 * The `entity_properties` condition, which checks properties of the entity, such as `on_fire`. Vanilla uses it on
 * `furnace_smelt`; the community schema doesn't list it.
 */
export interface ServerLootTableEntityPropertiesCondition {
    condition: "entity_properties";
    entity: "this";
    properties: {
        on_fire?: boolean;
        [property: string]: boolean | undefined;
    };
}
/** A loot condition, such as `random_chance` or `killed_by_player`. */
export type ServerLootTableCondition = Generated.Condition | ServerLootTableEntityPropertiesCondition;

/** The `furnace_smelt` loot function, which can be limited with `conditions`. */
export type ServerLootFurnaceSmelt = Omit<Generated.FurnaceSmelt, "conditions"> & { conditions?: ServerLootTableCondition[] };
/**
 * A loot item function, such as `set_count` or `enchant_randomly`. Used by loot table entries and trade items.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/loot_table.ts`.
 */
export type ServerLootItemFunction = Exclude<Generated.Functions, Generated.FurnaceSmelt> | ServerLootFurnaceSmelt;
/** A count, data or damage value: a number, or a `{ min, max }` range. */
export type ServerLootIntOrRange = Generated.IntOrRange;
/** An enchantment identifier, such as `sharpness`. */
export type ServerLootEnchantmentId = Generated.IDEnchantment;
/** An enchantment of `specific_enchants`: `{ id, level }`. */
export type ServerLootEnchantment = Generated.Enchantment;
