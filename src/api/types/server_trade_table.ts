import type * as Generated from "./generated/trade_table.ts";
import type { ServerLootItemFunction } from "./server_loot_item_functions.ts";

/** An option of a trade item's `choice` list. */
export type ServerTradeTableChoice = Omit<Exclude<Generated.Item, string>, "functions"> & { functions?: ServerLootItemFunction[] };
/** An item a trade wants or gives, with an optional quantity, price multiplier and loot functions. */
export type ServerTradeTableItem = Omit<Exclude<Generated.Trade["wants"][number], string>, "functions" | "choice"> & {
    functions?: ServerLootItemFunction[];
    choice?: (string | ServerTradeTableChoice)[];
};
/** A single trade. Items can be an identifier or a {@link ServerTradeTableItem}. */
export type ServerTradeTableTrade = Omit<Generated.Trade, "wants" | "gives"> & {
    wants: (string | ServerTradeTableItem)[];
    gives: (string | ServerTradeTableItem)[];
};
/** A group of trades in a tier, of which `num_to_select` are offered. */
export type ServerTradeTableGroup = Omit<Generated.Group, "trades"> & { trades?: ServerTradeTableTrade[] };
/**
 * A trade tier: a `trades` list, or `groups` of trades. The community schema requires both `total_exp_required` and
 * `groups`, but vanilla tiers use either `trades` or `groups`, and may leave out `total_exp_required`.
 */
export interface ServerTradeTableTier {
    total_exp_required?: number;
    trades?: ServerTradeTableTrade[];
    groups?: ServerTradeTableGroup[];
}
/**
 * A trade table (`BP/trading/*.json`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/trade_table.ts`.
 */
export type ServerTradeTable = Omit<Generated.TradeTable, "tiers"> & { tiers?: ServerTradeTableTier[] };
