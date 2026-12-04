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
