import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerFeatureLoose, ServerFeatureStrict, ServerFeatureType } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A world generation feature, such as an ore or a tree. Writes `BP/features/<subpath>/<name>.json`, named after the
 * identifier as the game requires. Place it with a {@link MinecraftServerFeatureRule}.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerFeature({
 *     "minecraft:ore_feature": {
 *         description: { identifier: "steel_ore_feature" }, // becomes $NAMESPACE:steel_ore_feature
 *         count: 8,
 *         replace_rules: [{ places_block: "$NAMESPACE:steel_ore", may_replace: ["minecraft:stone"] }],
 *     },
 * });
 * ```
 */
export class MinecraftServerFeature extends MinecraftWriteable<ServerFeatureLoose, ServerFeatureStrict> {
    public get Feature(): ServerFeatureLoose {
        return this.minecraftObj;
    }

    /** The feature types in the file. Exactly one is valid. */
    private get types(): ServerFeatureType[] {
        return Object.keys(this.minecraftObj).filter((key): key is ServerFeatureType => key !== "format_version");
    }

    public get Identifier(): string {
        return this.minecraftObj[this.types[0]]?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ServerFeatureLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerFeatureStrict {
        const types = this.types;
        if (types.length !== 1) {
            throw new Error(`A feature file must have exactly one feature type, such as minecraft:ore_feature. Found: ${types.join(", ") || "none"}`);
        }

        const description = this.minecraftObj[types[0]]?.description;
        if (!description?.identifier) {
            throw new Error(`Feature identifier is required (${types[0]}.description.identifier)`);
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        if (this.minecraftObj.format_version === undefined && this.minecraftObj["minecraft:scatter_feature"]?.iterations !== undefined) {
            this.addWarning(`${description.identifier}: from format version 1.21.10, scatter settings such as iterations go inside "distribution". Move them, or set an older format_version.`);
        }

        this.minecraftObj.format_version ??= "$FORMATVERSION";

        return this.minecraftObj as ServerFeatureStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        // Encoded first, because validating adds the warnings.
        const data = this.encode();

        return {
            endpoint: `BP/features/${this.subpath}${this.Shortname}.json`,
            response: {
                name: this.Shortname,
                data,
                warnings: this.warnings,
            },
        };
    }
}
