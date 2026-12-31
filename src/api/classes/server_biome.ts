import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerBiomeLoose, ServerBiomeStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A biome: climate, terrain materials, tags and where it generates. Writes `BP/biomes/<subpath>/<name>.biome.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerBiome({
 *     "minecraft:biome": {
 *         description: { identifier: "ashlands" }, // becomes $NAMESPACE:ashlands
 *         components: {
 *             "minecraft:climate": { temperature: 2, downfall: 0 },
 *             "minecraft:tags": { tags: ["overworld", "monster"] },
 *             "minecraft:replace_biomes": {
 *                 replacements: [{ dimension: "minecraft:overworld", targets: ["minecraft:desert"], amount: 0.5, noise_frequency_scale: 1 }],
 *             },
 *         },
 *     },
 * });
 * ```
 */
export class MinecraftServerBiome extends MinecraftWriteable<ServerBiomeLoose, ServerBiomeStrict> {
    public get Biome(): ServerBiomeLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj["minecraft:biome"]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ServerBiomeLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerBiomeStrict {
        const description = this.minecraftObj["minecraft:biome"]?.description;

        if (!description?.identifier) {
            throw new Error("Biome identifier is required (minecraft:biome.description.identifier)");
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        this.minecraftObj["minecraft:biome"].components ??= {};
        this.minecraftObj.format_version ??= "$FORMATVERSION";

        return this.minecraftObj as ServerBiomeStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/biomes/${this.subpath}${this.Shortname}.biome.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
