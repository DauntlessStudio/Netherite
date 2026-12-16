import * as path from "@std/path";

const VIRTUAL = "virtual";

/**
 * Ranks a source of merged data. Mod file output loses to files, and within each of those modules lose to the project.
 * @param source A source file path, or `virtual:<mod file path>` for mod file output.
 */
function sourcePriority(source: string): number {
    const virtual = source === VIRTUAL || source.startsWith(`${VIRTUAL}:`);
    const file = virtual ? source.slice(VIRTUAL.length + 1) : source;
    const inModule = path.resolve(file).startsWith(path.resolve("src", "modules") + path.SEPARATOR);

    return (virtual ? 0 : 2) + (inModule ? 0 : 1);
}

/**
 * Sorts sources of merged data so that later ones override earlier ones: module mod files, project mod files, module
 * files, then project files. The order sources were added in can't be used for this, because a file created while
 * watching is added last.
 */
export function bySourcePriority(a: string, b: string): number {
    return sourcePriority(a) - sourcePriority(b);
}
