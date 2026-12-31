import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientTextureSetLoose, ClientTextureSetStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A PBR texture set. Writes `RP/textures/<subpath>/<name>.texture_set.json`. Must be next to the textures it names, and
 * have the same name as the color texture.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientTextureSet({
 *     "minecraft:texture_set": {
 *         color: "steel",
 *         normal: "steel_normal",
 *         metalness_emissive_roughness_subsurface: "steel_mers",
 *     },
 * }, "steel", "blocks");
 * ```
 */
export class MinecraftClientTextureSet extends MinecraftWriteable<ClientTextureSetLoose, ClientTextureSetStrict> {
    public get TextureSet(): ClientTextureSetLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.name;
    }

    /**
     * @param obj The file's contents.
     * @param name The file name, without an extension.
     * @param subpath A directory inside `RP/textures` to write to.
     */
    constructor(obj: ClientTextureSetLoose, protected readonly name: string, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ClientTextureSetStrict {
        const layers = this.minecraftObj["minecraft:texture_set"];

        if (layers?.color === undefined) throw new Error(`Texture set ${this.name} requires minecraft:texture_set.color`);
        if (layers.metalness_emissive_roughness !== undefined && layers.metalness_emissive_roughness_subsurface !== undefined) {
            throw new Error(`Texture set ${this.name} can't have both metalness_emissive_roughness and metalness_emissive_roughness_subsurface`);
        }
        if (layers.normal !== undefined && layers.heightmap !== undefined) {
            throw new Error(`Texture set ${this.name} can't have both normal and heightmap`);
        }

        this.minecraftObj.format_version ??= "1.21.30";

        return this.minecraftObj as ClientTextureSetStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `RP/textures/${this.subpath}${this.name}.texture_set.json`,
            response: {
                name: this.name,
                data: this.encode(),
            },
        };
    }
}
