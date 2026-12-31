import type * as Generated from "./generated/server_feature_rule.ts";
import type { Optional } from "./open.ts";

/**
 * A feature rule file (`BP/feature_rules/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_feature_rule.ts`.
 */
export type ServerFeatureRuleStrict = Generated.ServerFeatureRule;
/** A feature rule file in which `format_version` may be left out (defaults to the project's). */
export type ServerFeatureRuleLoose = Optional<Generated.ServerFeatureRule, "format_version">;
/** When and in which biomes the feature is placed. */
export type ServerFeatureRuleConditions = Generated.Conditions;
/** The pass of world generation the feature is placed in. */
export type ServerFeatureRulePlacementPass = Generated.Conditions["placement_pass"];
/** How the feature is scattered through each chunk. */
export type ServerFeatureRuleDistribution = Generated.Distribution;
