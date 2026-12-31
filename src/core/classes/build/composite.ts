import * as path from "@std/path";
import { bySourcePriority, deepMergeReplace, JSONCParse, keywordReplacer, type KeywordContext, Logger, mergeCraftingItemCatalogs, mergeFlipbookTextures, mergeMaterials, mergeSkins, removeIfExists, writeTextToDist } from "../../utils/index.ts";
import { Config } from "../index.ts";
import type { ProjectOptions } from "../project.ts";
import type { ClientItemTexture, ClientTerrainTexture, ClientSounds, ClientSoundDefinitions, ClientBlocks, Skins, ClientMaterials, ClientFlipbookTextures, ServerCraftingItemCatalog } from "../../../api/api.ts";

/**
 * Combines two composite inputs. `source` is the later input and wins conflicts.
 */
export type CompositeMerge<T> = (target: T, source: T) => T;

/**
 * Applies {@link keywordReplacer} to every key and string value, leaving the input unchanged.
 */
function resolveKeywords(value: unknown, options: ProjectOptions, context: KeywordContext): unknown {
    if (typeof value === "string") return keywordReplacer(value, options, context);
    if (Array.isArray(value)) return value.map((item) => resolveKeywords(item, options, context));
    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [keywordReplacer(key, options, context), resolveKeywords(item, options, context)]),
        );
    }
    return value;
}

export class CompositeJSON<T extends object> {
    // deno-lint-ignore no-explicit-any
    private static readonly registry: Set<CompositeJSON<any>> = new Set();

    public static build(): void {
        this.registry.forEach(v => v.build());
    }

    public static watchMap(): Map<string, (filepath: string, event: Deno.FsEvent["kind"]) => void> {
        const map = new Map<string, (filepath: string, event: Deno.FsEvent["kind"]) => void>();

        this.registry.forEach(entry => {
            map.set(entry.fileGlob, entry.watch.bind(entry));
        });

        return map;
    }

    public static endWatch(): void {
        this.registry.values().forEach(composite => composite.fileMap.clear());
    }

    public readonly fileGlob: string;
    private readonly outPath: string;
    private readonly fileMap: Map<string, T> = new Map();
    private readonly merge: CompositeMerge<T>;
    
    public get OutPath() : string {
        return this.outPath.replace("RP", Config.Paths.rp.root).replace("BP", Config.Paths.bp.root).replace("SKINS", Config.Paths.skins.root);
    }
    
    /**
     * @param fileGlob Source files that feed this composite.
     * @param outPath The output path, starting with `RP`, `BP` or `SKINS`.
     * @param merge How two inputs combine. Defaults to a deep merge in which the later input's arrays replace the earlier ones.
     */
    constructor(fileGlob: string, outPath: string, merge: CompositeMerge<T> = deepMergeReplace) {
        this.fileGlob = fileGlob;
        this.outPath = outPath;
        this.merge = merge;

        CompositeJSON.registry.add(this);
    }

    public ingestDir(dirPath: string): void {
        try {
            Deno.statSync(dirPath);
        } catch (_error) {
            return;
        }

        for (const entry of Deno.readDirSync(dirPath)) {
            const filepath = path.join(dirPath, entry.name);
            this.ingestFile(filepath);
        }
    }

    protected ingestFile(filepath: string): void {
        if (path.globToRegExp(this.fileGlob).test(filepath)) {
            const fileContent: T = JSONCParse(Deno.readTextFileSync(filepath));
            this.fileMap.set(filepath, fileContent);
        }
    }

    /**
     * Adds generated data. Data from the same source is merged; generated data always loses to files.
     * @param source The mod file the data came from. Without one, the data goes into a shared entry.
     */
    public ingestData(data: T, source?: string): void {
        const key = CompositeJSON.virtualKey(source);
        const obj = this.fileMap.get(key);
        this.fileMap.set(key, obj !== undefined ? this.merge(obj, data) : data);
    }

    /**
     * Replaces everything a mod file contributes. An entry that already exists keeps its place in the merge order.
     * @param source The mod file.
     * @param items Its contributions, merged in order. Empty to remove the mod file's entry.
     * @returns Whether the composite changed, meaning the mod file contributed before or contributes now.
     */
    public replaceData(source: string, items: T[]): boolean {
        const key = CompositeJSON.virtualKey(source);

        if (!items.length) return this.fileMap.delete(key);

        this.fileMap.set(key, items.reduce((acc, v) => this.merge(acc, v)));
        return true;
    }

    private static virtualKey(source?: string): string {
        return source === undefined ? "virtual" : `virtual:${source}`;
    }

    public build(): void {
        if (this.fileMap.size === 0) {
            // The last contributor is gone, so the output must go too.
            removeIfExists(this.OutPath);
            return;
        }

        // Generated data merges first so files override it, and modules before the project, whatever order the entries
        // were added in.
        const ordered = this.fileMap.entries().toArray().sort(([a], [b]) => bySourcePriority(a, b));

        // Keywords are resolved before merging, so `$NAMESPACE_glow` from a module and `my_ns_glow` in the project
        // are recognised as the same key instead of both being written as `my_ns_glow`.
        const options = Config.Options;
        const obj = ordered
            .map(([, value]) => resolveKeywords(value, options, {beta: Config.Beta}) as T)
            .reduce((acc, v) => this.merge(acc, v));
        writeTextToDist(this.OutPath, JSON.stringify(obj, null, "\t"));
    }

    public buildSource(): void {
        if (this.fileMap.size > 0) {
            const obj = this.fileMap.values().reduce((acc, v) => this.merge(acc, v));
            const out = this.outPath.replace("RP", "./src/resource_pack").replace("BP", "./src/behavior_pack");
            writeTextToDist(out, JSON.stringify(obj, null, "\t"));
        }
    }

    public watch(filepath: string, event: Deno.FsEvent["kind"]): void {
        try {
            switch (event) {
                case "create": {
                    this.ingestFile(filepath);
                    break;
                }
                case "modify": {
                    this.ingestFile(filepath);
                    break;
                }
                case "rename": {
                    this.ingestFile(filepath);
                    break;
                }
                case "remove": {
                    this.fileMap.delete(filepath);
                    break;
                }
                default:
                    return;
            }

            this.build();
            Logger.log(`[${Logger.Colors.green("write")}] ${path.resolve(this.OutPath)}`);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            Logger.error(`Failed to read ${filepath} [${message}]`);
        }
    }
}

export const composites = {
    terrain_texture: new CompositeJSON<ClientTerrainTexture>("**/textures/terrain_texture.json", "RP/textures/terrain_texture.json"),
    item_texture: new CompositeJSON<ClientItemTexture>("**/textures/item_texture.json", "RP/textures/item_texture.json"),
    flipbook_textures: new CompositeJSON<ClientFlipbookTextures>("**/textures/flipbook_textures.json", "RP/textures/flipbook_textures.json", mergeFlipbookTextures),
    sounds: new CompositeJSON<ClientSounds>("**/sounds.json", "RP/sounds.json"),
    sound_definitions: new CompositeJSON<ClientSoundDefinitions>("**/sounds/sound_definitions.json", "RP/sounds/sound_definitions.json"),
    blocks: new CompositeJSON<ClientBlocks>("**/blocks.json", "RP/blocks.json"),
    skins: new CompositeJSON<Skins>("**/skins.json", "SKINS/skins.json", mergeSkins),
    entity_material: new CompositeJSON<ClientMaterials>("**/materials/entity.material", "RP/materials/entity.material", mergeMaterials),
    crafting_item_catalog: new CompositeJSON<ServerCraftingItemCatalog>("**/item_catalog/crafting_item_catalog.json", "BP/item_catalog/crafting_item_catalog.json", mergeCraftingItemCatalogs),
}