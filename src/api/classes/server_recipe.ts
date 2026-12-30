import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerRecipe, ServerRecipeDescription } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

const RecipeTypes = [
    "minecraft:recipe_shaped",
    "minecraft:recipe_shapeless",
    "minecraft:recipe_furnace",
    "minecraft:recipe_brewing_mix",
    "minecraft:recipe_brewing_container",
    "minecraft:recipe_smithing_transform",
    "minecraft:recipe_smithing_trim",
] as const;

/**
 * A class for creating and working with Server Recipes.
 */
export class MinecraftServerRecipe extends MinecraftWriteable<Partial<ServerRecipe>, ServerRecipe> {
    public get Recipe() : Partial<ServerRecipe> {
        return this.minecraftObj;
    }
    
    public get Identifier() : string {
        const recipe = this.minecraftObj as Partial<Record<typeof RecipeTypes[number], { description?: ServerRecipeDescription }>>;

        for (const type of RecipeTypes) {
            const identifier = recipe[type]?.description?.identifier;
            if (identifier) return identifier;
        }

        return "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: Partial<ServerRecipe>, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerRecipe {
        if (RecipeTypes.every(value => !(value in this.minecraftObj))) {
            throw new Error(`Recipe must include one of ${RecipeTypes.join(", ")}`);
        }

        this.minecraftObj.format_version = this.minecraftObj.format_version ?? "$FORMATVERSION";

        return this.minecraftObj as ServerRecipe;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        const response = {
            endpoint: `BP/recipes/${this.subpath}${this.Shortname}.json`,
            response: {
                name: `${this.Shortname}`,
                data: this.encode(),
            },
        };

        return response;
    }
}