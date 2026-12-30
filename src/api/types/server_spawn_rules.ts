import type * as Generated from "./generated/spawn_rules.ts";
import type { Override } from "./open.ts";

/** The `description` of a spawn rules file: the entity it applies to and the population pool it counts towards. */
export type ServerSpawnRulesDescription = Generated.Description;
/** The population pool an entity spawns from: `ambient`, `animal`, `water_animal`, `monster`, `cat` or `pillager`. */
export type ServerSpawnRulesPopulationControl = Generated.Description["population_control"];
/** A block in `minecraft:spawns_on_block_filter`: an identifier, or `{ name }`, which vanilla uses but the schema doesn't list. */
export type ServerSpawnRulesBlock = string | { name: string };
/** One set of conditions the entity can spawn under. An entity spawns when any entry of `conditions` is met. */
export type ServerSpawnRulesCondition = Override<Generated.Condition, {
    /** The block, or blocks, the entity can spawn on. */
    "minecraft:spawns_on_block_filter"?: string | ServerSpawnRulesBlock[];
}>;

/**
 * A spawn rules file (`BP/spawn_rules/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/spawn_rules.ts`.
 */
export interface ServerSpawnRulesStrict {
    /** Any version: vanilla uses versions the schema doesn't list, such as `1.17.0`. */
    format_version: string;
    "minecraft:spawn_rules": {
        description: ServerSpawnRulesDescription;
        conditions?: ServerSpawnRulesCondition[];
    };
}

/**
 * Spawn rules as given to `MinecraftServerSpawnRules`. `description` is needed by the time the file is written, but
 * can be left out of a `modify()` call.
 */
export interface ServerSpawnRulesLoose {
    /** Defaults to `1.8.0`, which nearly all vanilla spawn rules use. */
    format_version?: string;
    "minecraft:spawn_rules": {
        description?: ServerSpawnRulesDescription;
        conditions?: ServerSpawnRulesCondition[];
    };
}
