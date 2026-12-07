/**
 * A string-literal union that still accepts any other string. Editors keep offering the known values as
 * completions, because `string & {}` stops TypeScript from collapsing the union into plain `string`.
 */
export type OpenString<T extends string> = T | (string & {});

/**
 * Deeply loosens a generated schema type for file formats with undocumented values:
 * - string-literal unions accept any string (known values still autocomplete),
 * - objects accept extra properties of any type (known properties still autocomplete and keep their types).
 *
 * Non-string types are left alone, so a number where a string is expected is still an error.
 */
export type Open<T> = T extends string ? (string extends T ? T : OpenString<T>)
    : T extends readonly (infer U)[] ? Open<U>[]
    : T extends object ? { [K in keyof T]: Open<T[K]> } & { [key: string]: unknown }
    : T;

/**
 * `T` with the keys `K` made optional. Used to build the `*Loose` API types from the generated schema types: the
 * fields a `Minecraft*` class fills in for you (such as `format_version`) don't have to be given.
 */
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * `T` with the properties in `U` replacing those of the same name. Unlike `Omit<T, K> & U`, this keeps `T`'s named
 * properties when `T` also has an index signature (`Omit` collapses such a type to its index signature alone).
 */
export type Override<T, U> = { [K in keyof T as K extends keyof U ? never : K]: T[K] } & U;
