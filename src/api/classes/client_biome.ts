import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientBiomeLoose, ClientBiomeStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * How a biome looks and sounds. Writes `RP/biomes/<subpath>/<name>.client_biome.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientBiome({
 *     "minecraft:client_biome": {
 *         description: { identifier: "ashlands" }, // becomes $NAMESPACE:ashlands
 *         components: {
 *             "minecraft:fog_appearance": { fog_identifier: "$NAMESPACE:ashlands_fog" },
 *             "minecraft:sky_color": { sky_color: "#3b2b2b" },
 *         },
 *     },
 * });
 * ```
 */
export class MinecraftClientBiome extends MinecraftWriteable<ClientBiomeLoose, ClientBiomeStrict> {
    public get Biome(): ClientBiomeLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj["minecraft:client_biome"]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ClientBiomeLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ClientBiomeStrict {
        const description = this.minecraftObj["minecraft:client_biome"]?.description;

        if (!description?.identifier) {
            throw new Error("Client biome identifier is required (minecraft:client_biome.description.identifier)");
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        this.minecraftObj["minecraft:client_biome"].components ??= {};
        this.minecraftObj.format_version ??= "$FORMATVERSION";

        return this.minecraftObj as ClientBiomeStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `RP/biomes/${this.subpath}${this.Shortname}.client_biome.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
