import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientMaterialDefinition, ClientMaterials } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Entity materials, merged into `RP/materials/entity.material` together with the project's and modules'
 * `materials/entity.material` files. The project's own file wins on conflicts.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientMaterial()
 *     .addMaterial("my_entity_glow", { "+defines": ["USE_EMISSIVE"] }, "entity_alphatest");
 * ```
 */
export class MinecraftClientMaterial extends MinecraftWriteable<Partial<ClientMaterials>, ClientMaterials> {
    public get Materials(): Partial<ClientMaterials> {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return "";
    }

    constructor(obj: Partial<ClientMaterials> = {}) {
        super(obj);
    }

    /**
     * Adds a material definition.
     * @param name The material name, referenced from client entities and attachables.
     * @param definition The material's settings.
     * @param parent An existing material to inherit from, for example `entity_alphatest`. Produces the key `name:parent`.
     */
    public addMaterial(name: string, definition: ClientMaterialDefinition = {}, parent?: string): this {
        const key = parent ? `${name}:${parent}` : name;
        return this.modify({ materials: { version: "1.0.0", [key]: definition } });
    }

    protected override validate(): ClientMaterials {
        this.minecraftObj.materials ??= { version: "1.0.0" };
        this.minecraftObj.materials.version ??= "1.0.0";

        return this.minecraftObj as ClientMaterials;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: "entity_material",
            response: {
                name: "entity_material",
                data: this.encode(),
            },
        };
    }
}
