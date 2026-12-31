import * as path from "@std/path";
import { DistOwners, Logger, removeIfExists, resolveDistPath, sendToDist } from "../../utils/index.ts";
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
        // Other files in behavior_pack/scripts (such as the GameTest README) are never copied, matching a full build.
        ["**/behavior_pack/scripts/**", (filepath: string) => { if (filepath.endsWith(".ts")) Script.watch(); }],
        ["**/modules/*/tests/**/*.ts", Script.watch.bind(Script)],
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
                            await this.processBehaviorPath(subPath, watch);
                            continue;
                        }
                        
                        if (subEntry.isDirectory && this.isInModuleDirectory(subPath, "rp")) {
                            await this.processResourcePath(subPath, watch);
                            continue;
                        }
                        
                        if (subEntry.isDirectory && this.isInModuleDirectory(subPath, "skin_pack")) {
                            await this.processSkinPath(subPath, watch);
                            continue;
                        }
                    }
                }
            }
        } catch (_error) {
            // Do Nothing
        }

        if (Config.Options.type === "skin-pack") {
            await this.processSkinPath(this.skinsPath, watch);
        } else {
            if (Config.Options.include_skin_pack === true) {
                await this.processSkinPath(this.skinsPath, watch);
            }
            
            await this.processBehaviorPath(this.behaviorPath, watch);
            await this.processResourcePath(this.resourcePath, watch);
        }

        if (watch) {
            this.watch();
        }
    }

    public static endWatch(): void {
        if (this.endWatchCallback) this.endWatchCallback();
        DistOwners.clear();
    }

    /**
     * While watching, records which source file each dist file was copied from, so mod output doesn't replace it.
     */
    private static recorder(watch?: boolean): ((src: string, dest: string) => void) | undefined {
        return watch ? (src, dest) => DistOwners.add(dest, src) : undefined;
    }

    private static async processBehaviorPath(src: string, watch?: boolean): Promise<void> {
        try {
            Language.registerBehaviorTextsDir(path.join(src, "texts"));
            composites.crafting_item_catalog.ingestDir(path.join(src, "item_catalog"));
            await sendToDist(src, Config.Paths.bp.root, ["**/behavior_pack/scripts/", "**/*.ts"], this.recorder(watch));
        } catch (error) {
            Logger.error(String(error));
        }
    }

    private static async processResourcePath(src: string, watch?: boolean): Promise<void> {
        try {
            Language.ingestLangFiles(path.join(src, "texts"));
            composites.sound_definitions.ingestDir(path.join(src, "sounds"));
            composites.terrain_texture.ingestDir(path.join(src, "textures"));
            composites.item_texture.ingestDir(path.join(src, "textures"));
            composites.flipbook_textures.ingestDir(path.join(src, "textures"));
            composites.entity_material.ingestDir(path.join(src, "materials"));
            composites.sounds.ingestDir(src);
            composites.blocks.ingestDir(src);
    
            await sendToDist(src, Config.Paths.rp.root, ["**/.lang", "**/*.ts"], this.recorder(watch));
        } catch (error) {
            Logger.error(String(error));
        }
    }

    private static async processSkinPath(src: string, watch?: boolean): Promise<void> {
        try {
            composites.skins.ingestDir(src);
        
            await sendToDist(src, Config.Paths.skins.root, ["**/*.json", "**/*.lang"], this.recorder(watch));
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
        /** Paths that were created or moved in, which may be directories with files that have no events of their own. */
        const addedPaths = new Set<string>();

        let currentBranchRef = this.getBranchRef() ;

        const sync = (event: Deno.FsEvent) => {
            event.paths.forEach(path => changedPaths.add(path));
            if (event.kind === "create" || event.kind === "rename") event.paths.forEach(path => addedPaths.add(path));

            clearTimeout(debounceHandler);
            debounceHandler = setTimeout(() => {
                const newBranchRef = this.getBranchRef();
                
                if (currentBranchRef !== newBranchRef) {
                    Logger.log(`[${Logger.Colors.green("git")}] Detected change from ${currentBranchRef} to ${newBranchRef}. Rebuilding...`);
                    currentBranchRef = newBranchRef;
                    changedPaths.clear();
                    addedPaths.clear();
                    Project.rebuild();
                    return;
                }

                // On Linux a new directory is only watched after its own event, so files written into it right away
                // (a pasted folder, or `mkdir -p` and a write) never get one. Sync everything inside it instead.
                addedPaths.forEach((added) => this.filesIn(added).forEach((file) => changedPaths.add(file)));
                addedPaths.clear();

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

    /**
     * Every file inside a directory, at any depth. Empty if `dir` is not a directory.
     */
    private static filesIn(dir: string): string[] {
        let entries: Deno.DirEntry[];
        try {
            entries = Deno.readDirSync(dir).toArray();
        } catch (_error) {
            return [];
        }

        return entries.flatMap((entry) => {
            const entryPath = path.join(dir, entry.name);
            if (entry.isDirectory) return this.filesIn(entryPath);
            return entry.isFile ? [entryPath] : [];
        });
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

        const distPath = this.getDistFromPath(src);
        if (!distPath) return;
        const dest = resolveDistPath(distPath);

        if (stat) {
            DistOwners.add(dest, src);

            // A module file doesn't replace the project's copy, matching the order of a full build
            if (this.winner(dest) !== path.resolve(src)) return;

            try {
                sendToDist(src, dest);
                Logger.log(`[${Logger.Colors.green("write")}] ${dest}`);
            } catch (error) {
                Logger.error(`Failed to write ${dest}: ${error}`);
            }
            return;
        }

        DistOwners.delete(dest, src);

        // Another source of the same file remains (a module file under a removed project file), so copy it over.
        if (DistOwners.has(dest)) {
            this.restore(dest);
            return;
        }

        // The source may have been a directory, so release every file copied from inside it as well.
        const released = [dest];
        const srcPrefix = path.resolve(src) + path.SEPARATOR;
        for (const file of DistOwners.pathsUnder(dest)) {
            for (const source of DistOwners.sources(file)) {
                if (source.startsWith(srcPrefix)) DistOwners.delete(file, source);
            }
            released.push(file);
        }

        try {
            if (removeIfExists(dest, { recursive: true })) Logger.log(`[${Logger.Colors.red("remove")}] ${dest}`);
        } catch (error) {
            Logger.error(`Failed to remove ${dest}: ${error}`);
        }

        for (const file of released) this.restore(file);
    }

    /**
     * The source whose copy of a dist file wins: a project file over module files.
     * @param dest The dist file.
     */
    private static winner(dest: string): string | undefined {
        const sources = DistOwners.sources(dest);
        return sources.find((source) => !source.startsWith(this.modulePath + path.SEPARATOR)) ?? sources.at(-1);
    }

    /**
     * Rewrites a dist file after a source of it was removed: from the remaining source with priority, or from the mod
     * files that produce it, which are run again.
     * @param dest The dist file, already deleted.
     */
    private static restore(dest: string): void {
        const source = this.winner(dest);
        if (source) {
            try {
                sendToDist(source, dest);
                Logger.log(`[${Logger.Colors.green("write")}] ${dest}`);
            } catch (error) {
                Logger.error(`Failed to write ${dest}: ${error}`);
            }
            return;
        }

        // Includes output inside dest, when a whole directory was removed
        Module.claimants(dest).forEach((modFile) => Module.rerun(modFile));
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