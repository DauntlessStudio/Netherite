import * as path from "@std/path";
import { writeBufferToDist } from "../../utils/fileIO.ts";
import { ModuleManager, type WriteableModule, composites, Language, Manifest, type ProjectContext } from "../index.ts";
import { Config } from "../config.ts";
import { Logger } from "../../utils/index.ts";

/**
 * The response that returns from a mod file.
 */
export interface ModuleResponse {
    /**
     * The name of the object.
     */
    name: string;
    /**
     * The encoded data.
     */
    data: number[];
    /**
     * Warnings from the generation. Must be added after encoding/validation.
     */
    warnings?: string[];
}

export interface ModuleWriteable extends WriteableModule<ProjectContext, ModuleResponse> {}

interface WriteData {
    outputPath: string;
    content: number[];
}

export class Module {
    private static readonly srcDir: string = path.join(Deno.cwd(), "src");
    private static readonly filemap: Map<string, Map<string, number[]>> = new Map();
    private static endWatchCallback: () => void;

    public static async build(): Promise<void> {
        try {
            Deno.statSync(this.srcDir);
        } catch (_error) {
            return;
        }

        await this.iterate(async (filepath: string) => {
            if (filepath.endsWith(".mod.ts")) {
                await this.process(filepath, true);
            }
        });
    }

    public static endWatch(): void {
        if (this.endWatchCallback) this.endWatchCallback();
        this.filemap.clear();
    }

    public static async iterate(callback: (filepath: string) => Promise<void>): Promise<void> {
        const iterator = async (dirpath: string) => {
            dirpath = dirpath ?? this.srcDir;

            for (const dirEntry of Deno.readDirSync(dirpath)) {
                const entryPath = path.join(dirpath, dirEntry.name);
    
                if (dirEntry.isDirectory) {
                    await iterator(path.join(dirpath, dirEntry.name));
                } else if (dirEntry.isFile) {
                    await callback(entryPath);
                }
            }
        }

        await iterator(this.srcDir);
    }

    public static async watch(filepath: string, event: Deno.FsEvent["kind"]): Promise<void> {
        switch (event) {
                case "modify": {
                    try {
                        await this.process(filepath);
                    } catch (e) {
                        console.error(`Error loading module: ${filepath}`);
                        console.error(e);
                    }
                    break;
                }
                case "remove": {
                    this.remove(filepath);
                    break;
                }
                default: return;
        }
    }

    private static async process(filepath: string, silent?: boolean): Promise<void> {
        if (!filepath.endsWith(".mod.ts")) return;

        try {
            const stat = Deno.statSync(filepath);
            if (stat.isDirectory) return;
        } catch (_error) {
            // Do Nothing
        }

        try {
            // Run module file
            const result = await ModuleManager.run<ModuleResponse>(filepath, await Manifest.Context);
            if (!silent) Logger.log(`[${Logger.Colors.brightGreen("mode write")}] ${filepath}`);

            // Create new filemap entry if needed
            if (!this.filemap.has(filepath)) {
                this.filemap.set(filepath, new Map());
            }

            // Create cache of currently mapped output files
            const cachedFiles = this.filemap.get(filepath)?.keys().toArray() ?? [];

            // Prepare composites for writing
            const modifiedComposites = new Set<keyof typeof composites>();

            // Clear previous lang entries from this file once, so multiple lang writeables in the same file are additive
            let langDirty = cachedFiles.includes("language");
            Language.deleteLangData(filepath);

            // Iterate through responses
            for (const { endpoint, response } of result) {
                // Add entry to filemap
                const entry: WriteData = {
                    outputPath: endpoint
                        .replace("BP", Config.Paths.bp.root)
                        .replace("RP", Config.Paths.rp.root)
                        .replace("$PATH", path.join(Config.StudioName, Config.PackName)),
                    content: response.data
                };
                this.filemap.get(filepath)?.set(entry.outputPath, entry.content);

                // If output is a composite add it to list, if lang add entries, otherwise write file
                if (entry.outputPath in composites) {
                    const compositeKey = entry.outputPath as keyof typeof composites;
                    modifiedComposites.add(compositeKey);
                    composites[compositeKey].ingestData(JSON.parse(new TextDecoder().decode(new Uint8Array(entry.content))));
                } else if (entry.outputPath === "language") {
                    Language.ingestLangData(JSON.parse(new TextDecoder().decode(new Uint8Array(entry.content))), filepath, JSON.parse(response.name));
                    langDirty = true;
                } else {
                    writeBufferToDist(entry.outputPath, new Uint8Array(entry.content));
                    if (!silent) Logger.log(`[${Logger.Colors.green("write")}] ${path.resolve(entry.outputPath)}`);
                }

                // Remove any outputs from cache list
                if (cachedFiles.includes(entry.outputPath)) {
                    cachedFiles.splice(cachedFiles.indexOf(entry.outputPath), 1);
                }

                // Broadcast warnings from modules
                response.warnings?.forEach(warning => Logger.warn(`Warning in ${filepath}: ${warning}`));
            }

            // Update lang files
            if (langDirty) {
                Language.buildFromVirtual();
            }

            // Update composite files
            modifiedComposites.forEach(mod => {
                composites[mod].build();
                if (!silent) Logger.log(`[${Logger.Colors.green("write")}] ${path.resolve(composites[mod].OutPath)}`);
            });

            // Delete cached files
            for (const cachedFile of cachedFiles) {
                this.filemap.get(filepath)?.delete(cachedFile);

                // Lang data is virtual and was already cleared above
                if (cachedFile === "language") continue;

                Deno.removeSync(cachedFile);
                if (!silent) Logger.log(`[${Logger.Colors.red("remove")}] ${path.resolve(cachedFile)}`);

                // TODO: handled removed composite entries?
            }
        } catch (error) {
            Logger.error(`Cannot run "${filepath}". [${error}]`);
        }
    }

    private static remove(filepath: string, silent?: boolean): void {
        if (!silent) Logger.log(`[${Logger.Colors.brightRed("mode remove")}] "${filepath}"`);
        const cache = this.filemap.get(filepath);

        if (cache) {
            for (const file of cache.keys()) {
                if (file === "language") {
                    Language.deleteLangData(filepath);
                    Language.buildFromVirtual();
                } else {
                    Deno.removeSync(file);
                    if (!silent) Logger.log(`[${Logger.Colors.red("remove")}] ${path.resolve(file)}`);
                }
            }

            this.filemap.delete(filepath);
        }
    }
}