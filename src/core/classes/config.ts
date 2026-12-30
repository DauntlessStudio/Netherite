import "@std/dotenv/load";
import { platform } from 'node:process';
import { v4 } from "uuid";
import * as path from "@std/path";
import type { EnvironmentType, ProjectOptions } from "./project.ts";
import { Buffer } from "node:buffer";
import { assertFormatVersion, assertSafeNamespace, assertUUIDOverrides, JSONCParse, Logger, type UUIDCategory } from "../utils/index.ts";
import { ModuleManager } from "./index.ts";
import deno from "../../../deno.json" with {type: "json" };

interface ConfigPaths {
    root: string;
    bp: {
        root: string;
        scripts: string;
    };
    rp: {
        root: string;
    }
    skins: {
        root: string;
    }
}

interface JSRMeta {
    scope: string;
    name: string;
    latest: string;
    versions: {
        [key: string]: unknown
    }
}

export class Config {
    private static options: ProjectOptions;
    private static studioName: string;
    private static packName: string;
    private static meta?: JSRMeta;

    /**
     * Set by `--beta` on `build`/`export`. When false, `-beta` `@minecraft/*` modules are left out of the manifest.
     */
    public static Beta: boolean = false;

    public static get Options() : ProjectOptions {
        if (!this.options) {
            Logger.error("No config options set, is your netherite.config.ts file missing?");
            Deno.exit(1);
        }

        return this.options;
    }
    
    public static get StudioName() : string {
        if (!this.options) {
            Logger.error("No config options set, is your netherite.config.ts file missing?");
            Deno.exit(1);
        }

        return this.studioName;
    }
    
    public static get PackName() : string {
        if (!this.options) {
            Logger.error("No config options set, is your netherite.config.ts file missing?");
            Deno.exit(1);
        }

        return this.packName;
    }
    
    /**
     * @remarks The version of netherite that is currently installed globally on the system.
     */
    public static get InstalledNetheriteVersion() : string {
        return deno.version;
    }
    
    /**
     * @remarks The version of netherite that is installed in the local project as a dependency.
     */
    public static get LocalNetheriteVersion() : string {
        try {
            const deno = JSONCParse(Deno.readTextFileSync(path.join(Deno.cwd(), "deno.json")));
            const imported: string = deno.imports["@coldiron/netherite"];

            const version: string = imported.replace("jsr:@coldiron/netherite@", "").replace("^", "");

            return version;
        } catch (_error) {
            console.warn("No local version of netherite found, using global version instead.");
            return this.InstalledNetheriteVersion;
        }
    }
    
    /**
     * @remarks The latest version of netherite that is available on JSR.
     */
    public static get LatestNetheriteVersion() : Promise<string> {
        return new Promise<string>((resolve, reject) => {
            if (this.meta) {
                resolve(this.meta.latest);
            } else {
                fetch("https://jsr.io/@coldiron/netherite/meta.json").then(response => {
                    response.json().then((data: JSRMeta) => {
                        this.meta = data;
                        resolve(data.latest);
                    });
                }).catch(reject);
            }
        });
    }
    
    /**
     * @remarks The beta version of netherite that is available on JSR.
     */
    public static get BetaNetheriteVersion() : Promise<string> {
        function getBeta(meta: JSRMeta): string {
            const versions = Object.keys(meta.versions).filter((version) => version.includes("beta"));
            if (versions.length === 0) {
                throw new Error("No beta version found in meta.json");
            }
            return versions[0];
        }

        return new Promise<string>((resolve, reject) => {
            if (this.meta) {
                resolve(getBeta(this.meta));
            } else {
                fetch("https://jsr.io/@coldiron/netherite/meta.json").then(response => {
                    response.json().then((data: JSRMeta) => {
                        this.meta = data;
                        resolve(getBeta(this.meta));
                    });
                }).catch(reject);
            }
        });
    }
    
    public static get MojangDirectory() : string {
        const APPDATA = (Deno.env.get("APPDATA") || (platform == 'darwin' ? Deno.env.get("HOME") + '/Library/Preferences' : Deno.env.get("HOME") + "/.local/share")).replace(/\\/g, '/');
        return `${APPDATA}/Minecraft Bedrock/Users/Shared/games/com.mojang`;
    }

    public static get HomeDirectory() : string {
        const home = (Deno.env.get("USERPROFILE") ?? Deno.env.get("HOME") ?? "").replace(/\\/g, '/');
        return home;
    }

    public static get NetheriteDirectory() : string {
        return path.join(this.HomeDirectory, ".netherite");
    }

    public static get DownloadDirectory() : string {
        return path.join(this.HomeDirectory, "Downloads");
    }

    public static get Paths(): ConfigPaths {
        const root = this.Options.type === "world" ? "./dist/Content/world_template/" : "./dist/Content/";
        const bpRoot = root + "behavior_packs/" + this.packName + "_bp/";
        const rpRoot = root + "resource_packs/" + this.packName + "_rp/";
        const skinRoot = "./dist/Content/skin_pack";

        return {
            root,
            bp: {
                root: bpRoot,
                scripts: bpRoot + "scripts/",
            },
            rp: {
                root: rpRoot,
            },
            skins: {
                root: skinRoot,
            },
        }
    }
    
    public static setOptions(options: ProjectOptions): void {
        this.options = Object.freeze(options);

        const namespaceParts = this.Options.namespace.split("_");

        if (namespaceParts.length !== 2) {
            Logger.warn(`Mojang recommends your namespace use <studio_name>_<pack_name>. Your namespace is: ${this.Options.namespace}`);
            this.packName = this.Options.namespace;
            this.studioName = "";
            return;
        }

        this.studioName = namespaceParts[0];
        this.packName = namespaceParts[1];
    }

    public static async ingestConfig(environment?: EnvironmentType): Promise<void> {
        environment = environment ?? "development";

        try {
            Deno.statSync(path.join(Deno.cwd(), "netherite.config.ts"));
        } catch (_error) {
            throw new Error("No config file found in the root of your project, please create a netherite.config.ts file.");
        }
        
        let config: Omit<ProjectOptions, "environment">;
        try {
            // Environment is ommitted because it is provided by Netherite rather than the config file.
            const value = await ModuleManager.run<Omit<ProjectOptions, "environment">>(path.join(Deno.cwd(), "netherite.config.ts"));
            config = value[0].response;
        } catch (error) {
            throw `Encountered fatal issue processing netherite.config.ts. [${error}]\nAborting...`;
        }

        // $FORMATVERSION is written into pack files, where Minecraft cannot parse a four-part version.
        try {
            assertFormatVersion(config.format_version);
        } catch (error) {
            throw `netherite.config.ts: ${(error as Error).message}`;
        }

        // The namespace becomes part of the output directories, so it must not be able to form a path.
        try {
            assertSafeNamespace(config.namespace);
        } catch (error) {
            throw `netherite.config.ts: ${(error as Error).message}`;
        }

        try {
            assertUUIDOverrides(config.uuids);
        } catch (error) {
            throw `netherite.config.ts: ${(error as Error).message}`;
        }

        this.setOptions({environment, ...config});
    }

    /**
     * The UUID for a manifest category: the override from `uuids` in `netherite.config.ts`, or one derived from `uuid`.
     */
    public static async getUUID(category: string): Promise<string> {
        const override = Config.Options.uuids?.[category as UUIDCategory];
        if (override) return override;

        const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(Buffer.from(category + Config.Options.uuid)));
        return v4({rng: () => new Uint8Array(Buffer.from(hash, 0, 16))});
    }
}