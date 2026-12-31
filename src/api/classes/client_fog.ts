import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientFogLoose, ClientFogStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Fog settings, used by client biomes and the `/fog` command. Writes `RP/fogs/<subpath>/<name>.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientFog({
 *     "minecraft:fog_settings": {
 *         description: { identifier: "ashlands_fog" }, // becomes $NAMESPACE:ashlands_fog
 *         distance: {
 *             air: { fog_start: 0.2, fog_end: 0.8, fog_color: "#3b2b2b", render_distance_type: "render" },
 *         },
 *     },
 * });
 * ```
 */
export class MinecraftClientFog extends MinecraftWriteable<ClientFogLoose, ClientFogStrict> {
    public get Fog(): ClientFogLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj["minecraft:fog_settings"]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ClientFogLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ClientFogStrict {
        const description = this.minecraftObj["minecraft:fog_settings"]?.description;

        if (!description?.identifier) {
            throw new Error("Fog identifier is required (minecraft:fog_settings.description.identifier)");
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        this.minecraftObj.format_version ??= "$FORMATVERSION";

        return this.minecraftObj as ClientFogStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `RP/fogs/${this.subpath}${this.Shortname}.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
