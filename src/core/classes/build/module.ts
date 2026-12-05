import * as path from "@std/path";
import { pooledMap } from "@std/async/pool";
import { writeBufferToDist } from "../../utils/fileIO.ts";
import { ModuleManager, type WriteableModule, type WriteableResponse, composites, Language, Manifest, type ProjectContext } from "../index.ts";
import { Config } from "../config.ts";
import { Logger, dependencyKey, localDependencies, resolveModuleOutput } from "../../utils/index.ts";
import { LANG_TYPES, type LangType } from "../../../api/types/client_language.ts";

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

/** A checked mod file output. For `file`, `outputPath` is an absolute path inside a pack. */
type PlannedOutput =
    | { kind: "composite"; outputPath: string; response: ModuleResponse }
    | { kind: "language"; outputPath: "language"; response: ModuleResponse; langs: LangType[] | "all" }
    | { kind: "file"; outputPath: string; response: ModuleResponse };

/** How many mod files run, or have their dependencies read, at the same time. */
const POOL_LIMIT = Math.max(2, Math.min(8, navigator.hardwareConcurrency ?? 4));

export class Module {
    private static readonly srcDir: string = path.join(Deno.cwd(), "src");
    private static readonly filemap: Map<string, Map<string, number[]>> = new Map();
    private static endWatchCallback: () => void;

    /** Whether the build is watching, which turns on dependency tracking. */
    private static watching = false;
    /** For each dependency, keyed with {@link dependencyKey}: the mod files that import it. */
    private static readonly dependents: Map<string, Set<string>> = new Map();
    /** For each mod file: the dependencies it imported when it last ran, keyed with {@link dependencyKey}. */
    private static readonly dependencies: Map<string, Set<string>> = new Map();
    /** Mod files waiting to be run again, or removed if they no longer exist. Processed one at a time. */
    private static readonly queue: Set<string> = new Set();
    private static draining?: Promise<void>;

    public static async build(watch?: boolean): Promise<void> {
        this.watching = watch === true;

        try {
            Deno.statSync(this.srcDir);
        } catch (_error) {
            return;
        }

        const filepaths: string[] = [];
        await this.iterate((filepath: string) => {
            if (filepath.endsWith(".mod.ts")) filepaths.push(filepath);
            return Promise.resolve();
        });

        // Each run gets its own Worker in the daemon, so runs can overlap. Results are applied in file order.
        const runs = pooledMap(POOL_LIMIT, filepaths, async (filepath) => ({ filepath, result: await this.run(filepath) }));
        for await (const { filepath, result } of runs) {
            if (result) this.apply(filepath, result, true);
        }

        // Read the dependency graphs in the background, so watching starts without waiting for them.
        if (this.watching) this.refreshAllDependencies(filepaths);
    }

    private static async refreshAllDependencies(filepaths: string[]): Promise<void> {
        // refreshDependencies never throws, so the pool always drains.
        for await (const _ of pooledMap(POOL_LIMIT, filepaths, (filepath) => this.refreshDependencies(filepath))) {
            // Nothing to collect
        }
    }

    public static endWatch(): void {
        if (this.endWatchCallback) this.endWatchCallback();
        this.filemap.clear();
        this.dependents.clear();
        this.dependencies.clear();
        this.queue.clear();
        this.watching = false;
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

    /**
     * Handles a watch event for a `*.mod.ts` file. The file is queued, so it runs once per batch of changes.
     */
    public static watch(filepath: string, _event: Deno.FsEvent["kind"]): void {
        this.enqueue(filepath);
    }

    /**
     * Handles a watch event for a file that is not a `*.mod.ts` file: every mod file that imports it is run again.
     * @param filepath The changed file.
     */
    public static dependencyChanged(filepath: string): void {
        this.dependents.get(dependencyKey(filepath))?.forEach((modFile) => this.enqueue(modFile));
    }

    private static enqueue(filepath: string): void {
        this.queue.add(filepath);
        this.draining ??= this.drain();
    }

    private static async drain(): Promise<void> {
        while (this.queue.size) {
            const [filepath] = this.queue;
            this.queue.delete(filepath);

            try {
                if (this.exists(filepath)) await this.process(filepath);
                else this.remove(filepath);
            } catch (error) {
                Logger.error(`Error loading module: ${filepath}\n${error}`);
            }
        }

        this.draining = undefined;
    }

    private static exists(filepath: string): boolean {
        try {
            return Deno.statSync(filepath).isFile;
        } catch (_error) {
            return false;
        }
    }

    private static async process(filepath: string, silent?: boolean): Promise<void> {
        if (!filepath.endsWith(".mod.ts")) return;

        const result = await this.run(filepath);
        if (!result) return;

        this.apply(filepath, result, silent);
        if (this.watching) await this.refreshDependencies(filepath);
    }

    /**
     * Runs a mod file in the daemon.
     * @returns What its writeables returned, or `undefined` if it failed, which is logged.
     */
    private static async run(filepath: string): Promise<WriteableResponse<ModuleResponse>[] | undefined> {
        try {
            return await ModuleManager.run<ModuleResponse>(filepath, await Manifest.Context);
        } catch (error) {
            Logger.error(`Cannot run "${filepath}". [${error}]`);
        }
    }

    /**
     * Records which local files a mod file imports, so a change to one of them runs the mod file again.
     * Reads the module graph with `deno info`. If that fails, the previous record is kept.
     */
    private static async refreshDependencies(filepath: string): Promise<void> {
        let dependencies: string[];

        try {
            const output = await new Deno.Command("deno", {
                // A file URL, because deno info reads an absolute Windows path (`C:\...`) as a URL with a `c:` scheme.
                args: ["info", "--json", "--config", "deno.json", path.toFileUrl(path.resolve(filepath)).href],
                stdout: "piped",
                stderr: "null",
            }).output();
            if (!output.success) return;

            dependencies = localDependencies(JSON.parse(new TextDecoder().decode(output.stdout)));
        } catch (_error) {
            return;
        }

        // The build may have stopped watching while deno info ran.
        if (this.watching) this.setDependencies(filepath, dependencies);
    }

    private static setDependencies(filepath: string, dependencies: string[]): void {
        for (const previous of this.dependencies.get(filepath) ?? []) {
            const modFiles = this.dependents.get(previous);
            modFiles?.delete(filepath);
            if (modFiles?.size === 0) this.dependents.delete(previous);
        }

        if (!dependencies.length) {
            this.dependencies.delete(filepath);
            return;
        }

        this.dependencies.set(filepath, new Set(dependencies));
        for (const dependency of dependencies) {
            if (!this.dependents.has(dependency)) this.dependents.set(dependency, new Set());
            this.dependents.get(dependency)!.add(filepath);
        }
    }

    /**
     * Checks every output of a mod file before anything is written. Mod output comes from untrusted code, and the
     * paths recorded here are both written and later deleted by this process, so a bad entry rejects the whole result.
     * @throws If an entry's endpoint or language list is invalid.
     */
    private static plan(result: WriteableResponse<ModuleResponse>[]): PlannedOutput[] {
        if (!Array.isArray(result)) throw new Error("Expected an array of outputs.");

        const roots = { BP: Config.Paths.bp.root, RP: Config.Paths.rp.root };
        const pathValue = path.join(Config.StudioName, Config.PackName);
        const distRoot = path.resolve("dist");

        return result.map(({ endpoint, response }) => {
            if (typeof endpoint === "string" && Object.hasOwn(composites, endpoint)) {
                return { kind: "composite", outputPath: endpoint, response };
            }

            if (endpoint === "language") {
                return { kind: "language", outputPath: "language", response, langs: this.parseLangs(response.name) };
            }

            return { kind: "file", outputPath: resolveModuleOutput(endpoint, roots, pathValue, distRoot), response };
        });
    }

    /**
     * Parses the language list of a language output, which must be `"all"` or known languages.
     */
    private static parseLangs(name: unknown): LangType[] | "all" {
        let langs: unknown;
        try {
            langs = JSON.parse(String(name));
        } catch (_error) {
            throw new Error(`Invalid language list ${JSON.stringify(name)}.`);
        }

        if (langs === "all") return langs;
        if (Array.isArray(langs) && langs.every((lang) => (LANG_TYPES as readonly unknown[]).includes(lang))) return langs as LangType[];

        throw new Error(`Invalid language list ${JSON.stringify(name)}: expected "all" or languages such as ["en_US"].`);
    }

    /**
     * Writes a mod file's output and removes the output it no longer produces.
     */
    private static apply(filepath: string, result: WriteableResponse<ModuleResponse>[], silent?: boolean): void {
        let outputs: PlannedOutput[];
        try {
            outputs = this.plan(result);
        } catch (error) {
            Logger.error(`Rejected the output of "${filepath}", nothing was written. [${error instanceof Error ? error.message : error}]`);
            return;
        }

        try {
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
            for (const output of outputs) {
                const { response } = output;

                // Add entry to filemap
                const entry: WriteData = {
                    outputPath: output.outputPath,
                    content: response.data
                };
                this.filemap.get(filepath)?.set(entry.outputPath, entry.content);

                // If output is a composite add it to list, if lang add entries, otherwise write file
                if (output.kind === "composite") {
                    const compositeKey = entry.outputPath as keyof typeof composites;
                    modifiedComposites.add(compositeKey);
                    composites[compositeKey].ingestData(JSON.parse(new TextDecoder().decode(new Uint8Array(entry.content))));
                } else if (output.kind === "language") {
                    Language.ingestLangData(JSON.parse(new TextDecoder().decode(new Uint8Array(entry.content))), filepath, output.langs);
                    langDirty = true;
                } else {
                    writeBufferToDist(entry.outputPath, new Uint8Array(entry.content));
                    if (!silent) Logger.log(`[${Logger.Colors.green("write")}] ${entry.outputPath}`);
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
            Logger.error(`Cannot write the output of "${filepath}". [${error}]`);
        }
    }

    private static remove(filepath: string, silent?: boolean): void {
        this.setDependencies(filepath, []);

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