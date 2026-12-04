import type { ManifestPack, ProjectContext, ProjectOptions, ScriptDependency, UUIDCategory } from "../core/core.ts";
import type { Manifest } from "./types/index.ts";

export type { ManifestPack, ProjectContext, ScriptDependency, UUIDCategory };

function getContext(): ProjectContext {
    // deno-lint-ignore no-explicit-any
    const context = (self as any).netherite as ProjectContext | undefined;

    if (!context) {
        throw new Error("Project context is only available in *.mod.ts files during a Netherite build (not in netherite.config.ts).");
    }

    return context;
}

/**
 * The shape of {@link Context}.
 */
export interface ProjectContextReader {
    /** The options from `netherite.config.ts`, plus the build environment. */
    readonly options: Readonly<ProjectOptions>;
    /** True when the build was run with `--beta`. */
    readonly beta: boolean;
    /** The `@minecraft/*` modules from `deno.json` that Netherite lists in the behavior pack manifest. */
    readonly scriptDependencies: readonly Readonly<ScriptDependency>[];
    /** The deterministic UUID Netherite generates for a manifest header or module. */
    uuid(category: UUIDCategory): string;
    /** A mutable copy of the manifest Netherite would generate for a pack, or undefined if the project has no such pack. */
    defaultManifest(pack: ManifestPack): Manifest | undefined;
}

/**
 * Read-only data about the project being built, available in `*.mod.ts` files.
 *
 * @example
 * ```ts
 * import * as netherite from "@coldiron/netherite/api";
 *
 * if (netherite.Context.options.environment === "development") { ... }
 * const bpUUID = netherite.Context.uuid("behavior");
 * ```
 */
export const Context: ProjectContextReader = {
    /** The options from `netherite.config.ts`, plus the build environment. */
    get options(): Readonly<ProjectOptions> {
        return getContext().options;
    },

    /** True when the build was run with `--beta`. */
    get beta(): boolean {
        return getContext().beta;
    },

    /** The `@minecraft/*` modules from `deno.json` that Netherite lists in the behavior pack manifest. */
    get scriptDependencies(): readonly Readonly<ScriptDependency>[] {
        return getContext().scriptDependencies;
    },

    /** The deterministic UUID Netherite generates for a manifest header or module. */
    uuid(category: UUIDCategory): string {
        return getContext().uuids[category];
    },

    /**
     * A mutable copy of the manifest Netherite would generate for a pack, or undefined if the project has no such pack.
     */
    defaultManifest(pack: ManifestPack): Manifest | undefined {
        const manifest = getContext().defaultManifests[pack];
        return manifest ? structuredClone(manifest) : undefined;
    },
};
