import * as path from "@std/path";

const VIRTUAL = "virtual";

/**
 * Ranks a source of merged data. Modules lose to the project, and within each of those mod file output loses to files.
 * @param source A source file path, or `virtual:<mod file path>` for mod file output.
 */
function sourcePriority(source: string): number {
    const virtual = source === VIRTUAL || source.startsWith(`${VIRTUAL}:`);
    const file = virtual ? source.slice(VIRTUAL.length + 1) : source;
    const inModule = path.resolve(file).startsWith(path.resolve("src", "modules") + path.SEPARATOR);

    return (inModule ? 0 : 2) + (virtual ? 0 : 1);
}

/**
 * Sorts sources of merged data so that later ones override earlier ones: module mod files, module files, project mod
 * files, then project files. Anything in the project overrides a module, so a project can replace a module's defaults
 * from a mod file without editing the module. The order sources were added in can't be used for this, because a file created while
 * watching is added last.
 */
export function bySourcePriority(a: string, b: string): number {
    return sourcePriority(a) - sourcePriority(b);
}
