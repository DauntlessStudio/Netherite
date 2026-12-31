import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientFlipbookTextures } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Animated block textures, merged into `RP/textures/flipbook_textures.json` together with the project's and modules'
 * `flipbook_textures.json` files. An entry for the same `atlas_tile`, `atlas_index` and `atlas_tile_variant` is replaced
 * by the source with priority.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientFlipbookTextures([
 *     { flipbook_texture: "textures/blocks/lamp", atlas_tile: "$NAMESPACE_lamp", ticks_per_frame: 4 },
 * ]);
 * ```
 */
export class MinecraftClientFlipbookTextures extends MinecraftWriteable<ClientFlipbookTextures, ClientFlipbookTextures> {
    public get FlipbookTextures(): ClientFlipbookTextures {
        return this.minecraftObj;
    }

    public override get Identifier(): string {
        return "";
    }

    /** Adds entries to the list. */
    public override modify(target: ClientFlipbookTextures): this {
        this.minecraftObj = [...this.minecraftObj, ...target];
        return this;
    }

    protected override validate(): ClientFlipbookTextures {
        if (!Array.isArray(this.minecraftObj)) throw new Error("Flipbook textures must be a list");

        for (const entry of this.minecraftObj) {
            if (!entry.flipbook_texture || !entry.atlas_tile) {
                throw new Error(`Flipbook textures require flipbook_texture and atlas_tile: ${JSON.stringify(entry)}`);
            }
        }

        return this.minecraftObj;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: "flipbook_textures",
            response: {
                name: "flipbook_textures",
                data: this.encode(),
            },
        };
    }
}
