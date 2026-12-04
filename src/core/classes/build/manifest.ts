import * as path from "@std/path";
import type * as types from "../../../api/types/index.ts";
import { Config } from "../config.ts";
import type { ProjectOptions } from "../project.ts";
import { doesPathExist, writeTextToDist } from "../../utils/fileIO.ts";
import { JSONCParse } from "../../utils/index.ts";
import { parseScriptDependencies, type ScriptDependency } from "../../utils/manifest_deps.ts";
import { Logger } from "../../utils/logger.ts";

export type ManifestPack = "bp" | "rp" | "world" | "skin";

export const UUID_CATEGORIES = ["behavior", "data", "script", "resource", "resources", "world", "world_template", "skin", "skin_pack"] as const;
export type UUIDCategory = typeof UUID_CATEGORIES[number];

/**
 * Read-only project data that Netherite computes and hands to `*.mod.ts` files.
 * Exposed to the API through `Context`.
 */
export interface ProjectContext {
    options: ProjectOptions;
    /** True when the build was run with `--beta`. */
    beta: boolean;
    uuids: Record<UUIDCategory, string>;
    /** The `@minecraft/*` modules from `deno.json` that are listed in the behavior pack manifest. */
    scriptDependencies: ScriptDependency[];
    /** The manifests Netherite generates when the project does not provide its own. */
    defaultManifests: Partial<Record<ManifestPack, types.Manifest>>;
}

export class Manifest {
    private static context?: Promise<ProjectContext>;

    /**
     * The context for the current build, computed once and cached until {@link reset}.
     */
    public static get Context(): Promise<ProjectContext> {
        this.context ??= this.createContext();
        return this.context;
    }

    /**
     * Clears the cached context. Called at the start of each build so config and `deno.json` changes are picked up.
     */
    public static reset(): void {
        this.context = undefined;
    }

    private static async createContext(): Promise<ProjectContext> {
        const uuids = Object.fromEntries(
            await Promise.all(UUID_CATEGORIES.map(async (category) => [category, await Config.getUUID(category)] as const)),
        ) as Record<UUIDCategory, string>;

        const scriptDependencies = Config.Options.type === "skin-pack" ? [] : this.readScriptDependencies();
        const options = Config.Options;

        const defaultManifests: ProjectContext["defaultManifests"] = {};

        if (options.type !== "skin-pack") {
            defaultManifests.bp = this.behaviorManifest(options, uuids, scriptDependencies);
            defaultManifests.rp = this.resourceManifest(options, uuids);
        }

        if (options.type === "world") {
            defaultManifests.world = this.worldManifest(options, uuids);
        }

        if (options.type === "skin-pack" || options.include_skin_pack) {
            defaultManifests.skin = this.skinManifest(uuids);
        }

        return { options, beta: Config.Beta, uuids, scriptDependencies, defaultManifests };
    }

    private static readScriptDependencies(): ScriptDependency[] {
        const denoPath = path.join(Deno.cwd(), "deno.json");
        let imports: Record<string, string> | undefined;

        try {
            imports = JSONCParse(Deno.readTextFileSync(denoPath)).imports;
        } catch (error) {
            if (error instanceof Deno.errors.NotFound) {
                throw new Error(`Could not read script dependencies, ${denoPath} does not exist`);
            }
            throw new Error(`Could not read script dependencies from ${denoPath} [${error}]`);
        }

        const result = parseScriptDependencies(imports, { beta: Config.Beta });

        for (const error of result.errors) {
            Logger.warn(error);
        }

        if (result.skipped.length) {
            const names = result.skipped.map((dep) => `${dep.module_name}@${dep.version}`).join(", ");
            Logger.warn(
                `Skipped beta script modules: ${names}. They are left out of the manifest because --beta was not passed, ` +
                `so scripts that import them will fail at runtime. Build with --beta for worlds that have Beta APIs enabled.`,
            );
        }

        return result.dependencies;
    }

    private static behaviorManifest(options: ProjectOptions, uuids: Record<UUIDCategory, string>, scriptDependencies: ScriptDependency[]): types.ManifestV2 {
        return {
            format_version: 2,
            header: {
                name: "pack.name",
                description: "pack.description",
                uuid: uuids.behavior,
                pack_scope: options.type === "add-on" ? "world" : undefined,
                version: [1, 0, 0],
                min_engine_version: this.engineVersion(options.format_version),
            },
            modules: [
                {
                    type: "data",
                    uuid: uuids.data,
                    version: [1, 0, 0],
                },
                {
                    type: "script",
                    language: "javascript",
                    uuid: uuids.script,
                    version: [1, 0, 0],
                    entry: "scripts/main.js",
                },
            ],
            dependencies: [
                {
                    uuid: uuids.resource,
                    version: [1, 0, 0],
                },
                ...scriptDependencies.map((dep) => ({ ...dep })),
            ],
            metadata: options.type === "add-on" ? { product_type: "addon" } : undefined,
            capabilities: options.environment === "development" ? ["script_eval"] : undefined,
        };
    }

    private static resourceManifest(options: ProjectOptions, uuids: Record<UUIDCategory, string>): types.ManifestV2 {
        return {
            format_version: 2,
            header: {
                name: "pack.name",
                description: "pack.description",
                uuid: uuids.resource,
                pack_scope: options.type === "add-on" ? "world" : undefined,
                version: [1, 0, 0],
                min_engine_version: this.engineVersion(options.format_version),
            },
            modules: [
                {
                    type: "resources",
                    uuid: uuids.resources,
                    version: [1, 0, 0],
                },
            ],
            dependencies: [
                {
                    uuid: uuids.behavior,
                    version: [1, 0, 0],
                },
            ],
            metadata: options.type === "add-on" ? { product_type: "addon" } : undefined,
            capabilities: options.vibrant_visuals ? ["pbr"] : undefined,
        };
    }

    private static worldManifest(options: ProjectOptions, uuids: Record<UUIDCategory, string>): types.ManifestV2 {
        return {
            format_version: 2,
            header: {
                name: "pack.name",
                description: "pack.description",
                uuid: uuids.world,
                lock_template_options: true,
                version: [1, 0, 0],
                base_game_version: this.engineVersion(options.format_version),
            },
            modules: [
                {
                    type: "world_template",
                    uuid: uuids.world_template,
                    version: [1, 0, 0],
                },
            ],
            metadata: {
                authors: [options.author],
            },
        };
    }

    private static skinManifest(uuids: Record<UUIDCategory, string>): types.ManifestV1 {
        return {
            format_version: 1,
            header: {
                name: "pack.name",
                uuid: uuids.skin,
                version: [1, 0, 0],
            },
            modules: [
                {
                    type: "skin_pack",
                    uuid: uuids.skin_pack,
                    version: [1, 0, 0],
                },
            ],
        };
    }

    /**
     * Converts a format version such as `1.21.90` into the `[major, minor, patch]` tuple manifests use.
     * A fourth build segment, as in Mojang's release versions (`1.26.60.5`, which `netherite init` writes for
     * `latest`), is accepted and dropped.
     */
    public static engineVersion(formatVersion: string): types.ManifestVersion {
        const parts = formatVersion.split(".").map(Number);

        if (parts.length < 3 || parts.length > 4 || parts.some((part) => !Number.isInteger(part) || part < 0)) {
            throw new Error(`Invalid format_version "${formatVersion}", expected <major>.<minor>.<patch> such as 1.21.90`);
        }

        return [parts[0], parts[1], parts[2]];
    }

    private static manifestPath(pack: ManifestPack): string {
        switch (pack) {
            case "bp": return path.join(Config.Paths.bp.root, "manifest.json");
            case "rp": return path.join(Config.Paths.rp.root, "manifest.json");
            case "world": return path.join(Config.Paths.root, "manifest.json");
            case "skin": return path.join(Config.Paths.skins.root, "manifest.json");
        }
    }

    /**
     * Writes the generated manifests. A manifest already in `dist` (copied from `src/` or written by a `*.mod.ts` file)
     * fully replaces the generated one for that pack.
     */
    public static async build(): Promise<void> {
        const { defaultManifests } = await this.Context;

        for (const [pack, manifest] of Object.entries(defaultManifests) as [ManifestPack, types.Manifest][]) {
            const outPath = this.manifestPath(pack);

            if (doesPathExist(outPath)) {
                Logger.log(`Using project-provided manifest for ${pack}: ${path.resolve(outPath)}`, true);
                continue;
            }

            writeTextToDist(outPath, JSON.stringify(manifest, null, "\t"), false);
        }
    }
}
