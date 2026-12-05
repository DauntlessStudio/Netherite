import * as path from "@std/path";

/**
 * Normalizes a file path for use as a key in the module dependency graph, so paths from `deno info` and from
 * `Deno.watchFs` events compare equal. Windows paths are case-insensitive, so they are lowercased there.
 * @param filepath The file path.
 * @returns The normalized absolute path.
 */
export function dependencyKey(filepath: string): string {
    const resolved = path.resolve(filepath);
    return Deno.build.os === "windows" ? resolved.toLowerCase() : resolved;
}

/**
 * Reads the local files a module imports, directly or through other files, from the output of `deno info --json`.
 * @param info The parsed JSON output of `deno info --json <module>`.
 * @returns The paths of every `file:` module in the graph except the roots, normalized with {@link dependencyKey}.
 */
export function localDependencies(info: unknown): string[] {
    const graph = info as { roots?: string[], modules?: { specifier?: string }[] } | undefined;
    const roots = new Set(graph?.roots ?? []);
    const dependencies = new Set<string>();

    for (const module of graph?.modules ?? []) {
        const specifier = module.specifier;
        if (!specifier?.startsWith("file:") || roots.has(specifier)) continue;
        dependencies.add(dependencyKey(path.fromFileUrl(specifier)));
    }

    return [...dependencies];
}
