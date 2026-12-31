import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerFeatureRuleLoose, ServerFeatureRuleStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A feature rule, which places a feature during world generation. Writes `BP/feature_rules/<subpath>/<name>.json`, named
 * after the identifier as the game requires.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerFeatureRule({
 *     "minecraft:feature_rules": {
 *         description: { identifier: "steel_ore_rule", places_feature: "$NAMESPACE:steel_ore_feature" },
 *         conditions: {
 *             placement_pass: "underground_pass",
 *             "minecraft:biome_filter": { test: "has_biome_tag", value: "overworld" },
 *         },
 *         distribution: {
 *             iterations: 10,
 *             x: { distribution: "uniform", extent: [0, 16] },
 *             y: { distribution: "uniform", extent: [0, 60] },
 *             z: { distribution: "uniform", extent: [0, 16] },
 *         },
 *     },
 * });
 * ```
 */
export class MinecraftServerFeatureRule extends MinecraftWriteable<ServerFeatureRuleLoose, ServerFeatureRuleStrict> {
    public get FeatureRule(): ServerFeatureRuleLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj["minecraft:feature_rules"]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ServerFeatureRuleLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerFeatureRuleStrict {
        const description = this.minecraftObj["minecraft:feature_rules"]?.description;

        if (!description?.identifier) {
            throw new Error("Feature rule identifier is required (minecraft:feature_rules.description.identifier)");
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        if (!description.places_feature) {
            throw new Error(`Feature rule ${description.identifier} requires minecraft:feature_rules.description.places_feature`);
        }

        this.minecraftObj.format_version ??= "$FORMATVERSION";

        return this.minecraftObj as ServerFeatureRuleStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/feature_rules/${this.subpath}${this.Shortname}.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
