import * as path from "@std/path";
import { dependencyKey } from "./module_graph.ts";

/**
 * While watching, records which static source files (project and `src/modules`) were copied to each dist path.
 * Static sources win over `*.mod.ts` output, as they do in a full build where they are copied last, so a mod file
 * neither overwrites nor deletes a dist file that a static source provides. Only paths are kept, not contents.
 */
export class DistOwners {
    /** For each dist path, keyed with {@link dependencyKey}: the path as written, and the sources copied to it. */
    private static readonly owners: Map<string, { dest: string; sources: Set<string> }> = new Map();

    /** Records that `src` is copied to `dest`. */
    public static add(dest: string, src: string): void {
        const key = dependencyKey(dest);
        if (!this.owners.has(key)) this.owners.set(key, { dest: path.resolve(dest), sources: new Set() });
        this.owners.get(key)!.sources.add(path.resolve(src));
    }

    /** Removes `src` from the sources of `dest`. */
    public static delete(dest: string, src: string): void {
        const key = dependencyKey(dest);
        const entry = this.owners.get(key);
        entry?.sources.delete(path.resolve(src));
        if (entry?.sources.size === 0) this.owners.delete(key);
    }

    /** Whether a static source provides `dest`. */
    public static has(dest: string): boolean {
        return this.owners.has(dependencyKey(dest));
    }

    /** The static sources of `dest`, in the order they were recorded. */
    public static sources(dest: string): string[] {
        return [...this.owners.get(dependencyKey(dest))?.sources ?? []];
    }

    /** Every recorded dist path inside the directory `dir`, as it was written. */
    public static pathsUnder(dir: string): string[] {
        const prefix = dependencyKey(dir) + path.SEPARATOR;
        return this.owners.entries()
            .filter(([key]) => key.startsWith(prefix))
            .map(([, entry]) => entry.dest)
            .toArray();
    }

    public static clear(): void {
        this.owners.clear();
    }
}
