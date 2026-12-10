import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import { deepMerge } from "../../core/utils/object.ts";
import type { Manifest } from "../types/index.ts";
import { Context, type ManifestPack } from "../context.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * Shared behavior for manifest writeables. A manifest written by a `*.mod.ts` file fully replaces
 * the one Netherite would generate for that pack. A `manifest.json` in `src/` takes priority over both.
 */
abstract class MinecraftManifest extends MinecraftWriteable<Partial<Manifest>, Manifest> {
    protected abstract readonly endpoint: string;

    public get Manifest(): Partial<Manifest> {
        return this.minecraftObj;
    }

    public override get Identifier(): string {
        return "";
    }

    protected static defaultFor(pack: ManifestPack, modify?: DeepPartial<Manifest>): Partial<Manifest> {
        const manifest = Context.defaultManifest(pack);
        if (!manifest) throw new Error(`This project does not generate a ${pack} manifest`);

        return modify ? deepMerge(manifest, modify) : manifest;
    }

    protected override validate(): Manifest {
        const manifest = this.minecraftObj;

        if (manifest.format_version === undefined) throw new Error("Manifest format_version is required");
        if (!manifest.header?.uuid) throw new Error("Manifest header.uuid is required");
        if (!manifest.modules?.length) throw new Error("Manifest requires at least one module");

        return manifest as Manifest;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: this.endpoint,
            response: {
                name: "manifest",
                data: this.encode(),
            },
        };
    }
}

/**
 * The behavior pack manifest. Replaces the generated `manifest.json` for the behavior pack.
 *
 * @example
 * ```ts
 * // Start from what Netherite would generate and add a dependency.
 * MinecraftServerManifest.fromDefault({
 *     dependencies: [{ module_name: "@minecraft/server-net", version: "1.0.0-beta" }],
 * });
 * ```
 */
export class MinecraftServerManifest extends MinecraftManifest {
    protected readonly endpoint = "BP/manifest.json";

    /**
     * Creates the manifest Netherite would generate, deep-merged with `modify`. Arrays such as `dependencies` are appended to.
     */
    public static fromDefault(modify?: DeepPartial<Manifest>): MinecraftServerManifest {
        return new MinecraftServerManifest(this.defaultFor("bp", modify));
    }
}

/**
 * The resource pack manifest. Replaces the generated `manifest.json` for the resource pack.
 */
export class MinecraftClientManifest extends MinecraftManifest {
    protected readonly endpoint = "RP/manifest.json";

    /**
     * Creates the manifest Netherite would generate, deep-merged with `modify`. Arrays such as `capabilities` are appended to.
     */
    public static fromDefault(modify?: DeepPartial<Manifest>): MinecraftClientManifest {
        return new MinecraftClientManifest(this.defaultFor("rp", modify));
    }
}
