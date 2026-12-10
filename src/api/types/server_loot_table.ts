import type * as Generated from "./generated/loot_table.ts";
import type { ServerLootItemFunction, ServerLootTableCondition } from "./server_loot_item_functions.ts";

export type { ServerLootTableCondition } from "./server_loot_item_functions.ts";

/** A loot table entry: an item, another loot table, or nothing (`empty`). */
export type ServerLootTableEntry = Omit<Generated.Entry, "functions" | "pools"> & {
    functions?: ServerLootItemFunction[];
    /** Conditions that must be met for this entry to be picked. */
    conditions?: ServerLootTableCondition[];
    pools?: ServerLootTablePool[];
};
/** The `tiers` of a tiered pool. */
export type ServerLootTableTiers = Generated.Tiers;
/**
 * A loot pool. Weighted pools set `rolls`; tiered pools set `tiers` instead (the community schema requires `rolls` on
 * both).
 */
export type ServerLootTablePool = Omit<Generated.ASinglePool, "rolls" | "entries" | "conditions"> & {
    rolls?: Generated.IntOrRange;
    conditions?: ServerLootTableCondition[];
    entries?: ServerLootTableEntry[];
};
/**
 * A loot table (`BP/loot_tables/*.json`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/loot_table.ts`.
 */
export type ServerLootTable = Omit<Generated.LootTable, "pools"> & { pools?: ServerLootTablePool[] };
