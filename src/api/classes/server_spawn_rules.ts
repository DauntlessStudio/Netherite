import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerSpawnRulesLoose, ServerSpawnRulesStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A class for creating and working with an entity's spawn rules. Writes `BP/spawn_rules/<subpath>/<name>.json`.
 *
 * `modify()` adds to `conditions` instead of replacing them.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerSpawnRules({
 *     "minecraft:spawn_rules": {
 *         description: {
 *             identifier: "blocky", // becomes $NAMESPACE:blocky
 *             population_control: "animal",
 *         },
 *         conditions: [
 *             {
 *                 "minecraft:spawns_on_surface": {},
 *                 "minecraft:weight": { default: 10 },
 *                 "minecraft:biome_filter": { test: "has_biome_tag", value: "plains" },
 *             },
 *         ],
 *     },
 * });
 * ```
 */
export class MinecraftServerSpawnRules extends MinecraftWriteable<ServerSpawnRulesLoose, ServerSpawnRulesStrict> {
    public get SpawnRules(): ServerSpawnRulesLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj["minecraft:spawn_rules"]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ServerSpawnRulesLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerSpawnRulesStrict {
        const description = this.minecraftObj["minecraft:spawn_rules"]?.description;

        if (!description?.identifier) {
            throw new Error("Spawn rules identifier is required (minecraft:spawn_rules.description.identifier)");
        }

        if (!description.population_control) {
            throw new Error(`Spawn rules ${description.identifier} require minecraft:spawn_rules.description.population_control`);
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        // Not $FORMATVERSION: vanilla spawn rules stay on 1.8.0.
        this.minecraftObj.format_version ??= "1.8.0";

        return this.minecraftObj as ServerSpawnRulesStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/spawn_rules/${this.subpath}${this.Shortname}.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
