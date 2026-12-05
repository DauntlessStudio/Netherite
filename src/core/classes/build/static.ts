import * as path from "@std/path";
import { Logger, sendToDist } from "../../utils/index.ts";
import { Config } from "../index.ts";
import { Script } from "./script.ts";
import { Module } from "./module.ts";
import { Language } from "./language.ts";
import { CompositeJSON, composites } from "./composite.ts";
import { Project } from "../project.ts";

type ModuleSubdirectory = "bp"|"rp"|"skin_pack"|"root";

export class Static {
    private static readonly behaviorPath = path.join(Deno.cwd(), "src/behavior_pack");
    private static readonly resourcePath = path.join(Deno.cwd(), "src/resource_pack");
    private static readonly skinsPath = path.join(Deno.cwd(), "src/skin_pack");
    private static readonly modulePath = path.join(Deno.cwd(), "src/modules");
    private static endWatchCallback: () => void;

    /**
     * Files with special watch handling. Matched in insertion order and only the first match is called,
     * so more specific patterns (e.g. `*.mod.ts` inside `scripts/`) must come first.
     */
    private static readonly specialFiles: Map<string, (filepath: string, event: Deno.FsEvent["kind"]) => void> = new Map([
        ["**/*.lang", (filepath: string, event: Deno.FsEvent["kind"]) => Static.watchLang(filepath, event)],
        ["**/*.mod.ts", Module.watch.bind(Module)],
        ["**/scripts/**/*.ts", Script.watch.bind(Script)],
        ...CompositeJSON.watchMap()
    ]);

    public static async build(watch?: boolean) {
        // Ingest modules first, this allows projects to override module provided defaults
        try {
            for (const entry of Deno.readDirSync(this.modulePath)) {
                if (entry.isDirectory) {
                    for (const subEntry of Deno.readDirSync(path.join(this.modulePath, entry.name))) {
                        const subPath = path.join(this.modulePath, entry.name, subEntry.name);
        
                        if (subEntry.isDirectory && this.isInModuleDirectory(subPath, "bp")) {
                            await this.processBehaviorPath(subPath);
                            continue;
                        }
                        
                        if (subEntry.isDirectory && this.isInModuleDirectory(subPath, "rp")) {
                            await this.processResourcePath(subPath);
                            continue;
                        }
                        
                        if (subEntry.isDirectory && this.isInModuleDirectory(subPath, "skin_pack")) {
                            await this.processSkinPath(subPath);
                            continue;
                        }
                    }
                }
            }
        } catch (_error) {
            // Do Nothing
        }

        if (Config.Options.type === "skin-pack") {
            await this.processSkinPath(this.skinsPath);
        } else {
            if (Config.Options.include_skin_pack === true) {
                await this.processSkinPath(this.skinsPath);
            }
            
            await this.processBehaviorPath(this.behaviorPath);
            await this.processResourcePath(this.resourcePath);
        }

        if (watch) {
            this.watch();
        }
    }

    public static endWatch(): void {
        if (this.endWatchCallback) this.endWatchCallback();
    }

    private static async processBehaviorPath(src: string): Promise<void> {
        try {
            Language.registerBehaviorTextsDir(path.join(src, "texts"));
            composites.crafting_item_catalog.ingestDir(path.join(src, "item_catalog"));
            await sendToDist(src, Config.Paths.bp.root, ["**/behavior_pack/scripts/", "**/*.ts"]);
        } catch (error) {
            Logger.error(String(error));
        }
    }

    private static async processResourcePath(src: string): Promise<void> {
        try {
            Language.ingestLangFiles(path.join(src, "texts"));
            composites.sound_definitions.ingestDir(path.join(src, "sounds"));
            composites.terrain_texture.ingestDir(path.join(src, "textures"));
            composites.item_texture.ingestDir(path.join(src, "textures"));
            composites.entity_material.ingestDir(path.join(src, "materials"));
            composites.sounds.ingestDir(src);
            composites.blocks.ingestDir(src);
    
            await sendToDist(src, Config.Paths.rp.root, ["**/.lang", "**/*.ts"]);
        } catch (error) {
            Logger.error(String(error));
        }
    }

    private static async processSkinPath(src: string): Promise<void> {
        try {
            composites.skins.ingestDir(src);
        
            await sendToDist(src, Config.Paths.skins.root, ["**/*.json", "**/*.lang"]);
        } catch (error) {
            Logger.error(String(error));
        }
    }

    public static getDistFromPath(src: string): string|undefined {
        src = path.resolve(src);

        if (src.startsWith(this.behaviorPath)) {
            src = src.replace(this.behaviorPath, "");
            return path.resolve(path.join(Config.Paths.bp.root, src));
        }

        if (src.startsWith(this.resourcePath)) {
            src = src.replace(this.resourcePath, "");
            return path.resolve(path.join(Config.Paths.rp.root, src));
        }

        if (this.isInModuleDirectory(src, "bp")) {
            src = src.replace(this.modulePath, "");
            const segments = src.split(path.SEPARATOR_PATTERN).filter(Boolean);
            return path.resolve(path.join(Config.Paths.bp.root, ...segments.slice(2)));
        }

        if (this.isInModuleDirectory(src, "rp")) {
            src = src.replace(this.modulePath, "");
            const segments = src.split(path.SEPARATOR_PATTERN).filter(Boolean);
            return path.resolve(path.join(Config.Paths.rp.root, ...segments.slice(2)));
        }
    }

    private static async watch(): Promise<void> {
        let debounceHandler: NodeJS.Timeout | undefined;
        const changedPaths = new Set<string>();

        let currentBranchRef = this.getBranchRef() ;

        const sync = (event: Deno.FsEvent) => {
            event.paths.forEach(path => changedPaths.add(path));

            clearTimeout(debounceHandler);
            debounceHandler = setTimeout(() => {
                const newBranchRef = this.getBranchRef();
                
                if (currentBranchRef !== newBranchRef) {
                    Logger.log(`[${Logger.Colors.green("git")}] Detected change from ${currentBranchRef} to ${newBranchRef}. Rebuilding...`);
                    currentBranchRef = newBranchRef;
                    changedPaths.clear();
                    Project.rebuild();
                    return;
                }

                changedPaths.forEach(Static.syncPath.bind(Static));
                changedPaths.clear();
            }, 200);
        };

        const watcher = Deno.watchFs(path.join(Deno.cwd(), "src"), {recursive: true});
        this.endWatchCallback = () => watcher.close();

        for await (const event of watcher) {
            sync(event);
        }
    }

    private static syncPath(src: string): void {
        let stat: Deno.FileInfo | null = null;
        try {
            stat = Deno.statSync(src);
            if (stat.isDirectory) return;
        } catch (_error) {
            // File doesn't exist
        }

        // Any file can be imported by a *.mod.ts file. Run those again, then handle the file as usual: a file in
        // scripts/ still rebuilds the script bundle.
        if (!src.endsWith(".mod.ts")) Module.dependencyChanged(src);

        for (const [file, callback] of this.specialFiles.entries()) {
            if (path.globToRegExp(file).test(src)) {
                callback(src, stat ? "modify" : "remove");
                return;
            }
        }

        this.syncStatic(src, stat);
    }

    /**
     * Routes `.lang` file events. Resource pack lang files are merged by {@link Language}, all others are copied as-is.
     * @param src The lang filepath.
     * @param event The event type that was generated.
     */
    private static watchLang(src: string, event: Deno.FsEvent["kind"]): void {
        const absolute = path.resolve(src);

        if (absolute.startsWith(this.resourcePath) || this.isInModuleDirectory(absolute, "rp")) {
            Language.watch(src, event);
            return;
        }

        let stat: Deno.FileInfo | null = null;
        try {
            stat = Deno.statSync(src);
        } catch (_error) {
            // File doesn't exist
        }

        this.syncStatic(src, stat);
        Language.buildBehaviorLanguages();
    }

    /**
     * Copies or removes a file in the dist to match its source.
     * @param src The source filepath.
     * @param stat The source file's info, or null if it was removed.
     */
    private static syncStatic(src: string, stat: Deno.FileInfo | null): void {
        // TypeScript sources are never copied to the packs, matching a full build.
        if (src.endsWith(".ts")) return;

        const dest = this.getDistFromPath(src);
        if (!dest) return;

        if (stat) {
            try {
                sendToDist(src, dest);
                Logger.log(`[${Logger.Colors.green("write")}] ${dest}`);
            } catch (error) {
                Logger.error(`Failed to write ${dest}: ${error}`);
            }
        } else {
            try {
                Deno.removeSync(dest, { recursive: true });
                Logger.log(`[${Logger.Colors.red("remove")}] ${dest}`);
            } catch (_error) {
                // File already removed
            }
        }
    }

    private static getBranchRef(): string {
        try {
            return Deno.readTextFileSync(path.join(Deno.cwd(), ".git", "HEAD")).trim();
        } catch (_error) {
            return "unknown";
        }
    }

    private static isInModuleDirectory(directory: string, subdirectory: ModuleSubdirectory): boolean {
        const absoluteModuleDir = path.isAbsolute(this.modulePath) ? this.modulePath : path.resolve(Deno.cwd(), this.modulePath);
        const absoluteDirectory = path.isAbsolute(directory) ? directory : path.resolve(Deno.cwd(), directory);
    
        if (!absoluteDirectory.startsWith(absoluteModuleDir)) {
            return false;
        }
    
        const directorySegments = absoluteDirectory.replace(absoluteModuleDir, "").split(path.SEPARATOR_PATTERN).filter(Boolean);
    
        return RegExp(subdirectory, "i").test(directorySegments.at(1) ?? "") || absoluteDirectory === absoluteModuleDir;
    }
}