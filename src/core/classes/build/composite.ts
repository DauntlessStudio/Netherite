import * as path from "@std/path";
import { deepMerge, JSONCParse, keywordReplacer, Logger, mergeCraftingItemCatalogs, mergeMaterials, writeTextToDist } from "../../utils/index.ts";
import { Config } from "../index.ts";
import type { ProjectOptions } from "../project.ts";
import type { ClientItemTexture, ClientTerrainTexture, ClientSounds, ClientSoundDefinitions, ClientBlocks, Skins, ClientMaterials, ServerCraftingItemCatalog } from "../../../api/api.ts";

/**
 * Combines two composite inputs. `source` is the later input and wins conflicts.
 */
export type CompositeMerge<T> = (target: T, source: T) => T;

/**
 * Applies {@link keywordReplacer} to every key and string value, leaving the input unchanged.
 */
function resolveKeywords(value: unknown, options: ProjectOptions): unknown {
    if (typeof value === "string") return keywordReplacer(value, options);
    if (Array.isArray(value)) return value.map((item) => resolveKeywords(item, options));
    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [keywordReplacer(key, options), resolveKeywords(item, options)]),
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
     * @param merge How two inputs combine. Defaults to a deep merge, which concatenates arrays.
     */
    constructor(fileGlob: string, outPath: string, merge: CompositeMerge<T> = deepMerge) {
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

    public ingestData(data: T): void {
        let obj = this.fileMap.get("virtual");
        obj = obj !== undefined ? this.merge(obj, data) : data;
        this.fileMap.set("virtual", obj);
    }

    public build(): void {
        if (this.fileMap.size > 0) {
            // Keywords are resolved before merging, so `$NAMESPACE_glow` from a module and `my_ns_glow` in the project
            // are recognised as the same key instead of both being written as `my_ns_glow`.
            const options = Config.Options;
            const obj = this.fileMap.values()
                .map((value) => resolveKeywords(value, options) as T)
                .reduce((acc, v) => this.merge(acc, v));
            writeTextToDist(this.OutPath, JSON.stringify(obj, null, "\t"));
        }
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
    sounds: new CompositeJSON<ClientSounds>("**/sounds.json", "RP/sounds.json"),
    sound_definitions: new CompositeJSON<ClientSoundDefinitions>("**/sounds/sound_definitions.json", "RP/sounds/sound_definitions.json"),
    blocks: new CompositeJSON<ClientBlocks>("**/blocks.json", "RP/blocks.json"),
    skins: new CompositeJSON<Skins>("**/skins.json", "SKINS/skins.json"),
    entity_material: new CompositeJSON<ClientMaterials>("**/materials/entity.material", "RP/materials/entity.material", mergeMaterials),
    crafting_item_catalog: new CompositeJSON<ServerCraftingItemCatalog>("**/item_catalog/crafting_item_catalog.json", "BP/item_catalog/crafting_item_catalog.json", mergeCraftingItemCatalogs),
}