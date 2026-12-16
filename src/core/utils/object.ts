import * as mod from "@std/collections/deep-merge";

export function deepMerge<Source extends object, Modifier extends object>(target: Source, source:Modifier): Source {
    return mod.deepMerge(target, source) as Source;
}

/**
 * Like {@link deepMerge}, but an array in `source` replaces the one in `target` instead of being appended to it.
 */
export function deepMergeReplace<T extends object>(target: T, source: T): T {
    return mod.deepMerge(target as Record<PropertyKey, unknown>, source as Record<PropertyKey, unknown>, { arrays: "replace" }) as T;
}
