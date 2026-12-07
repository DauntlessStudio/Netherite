import type * as Generated from "./generated/server_entity.ts";

/** Who a filter tests: `self`, `other`, `target`, `player`, `parent`, `damager` or `block`. */
export type ServerFilterSubject = Generated.Subject;
/** A filter comparison operator, such as `==` or `<`. */
export type ServerFilterOperator = Generated.Operator;
/** A single filter test, such as `{ test: "has_tag", value: "boss" }`. */
export type ServerFilterTest = Generated.FiltersSpec;
/**
 * Entity filters: a single test, a list of tests (all must pass), or `all_of`/`any_of`/`none_of` groups.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_entity.ts`.
 */
export type ServerFilters = Generated.Filters;
