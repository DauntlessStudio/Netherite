import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientBlocks } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A class for creating and working with Client Blocks.
 */
export class MinecraftClientBlocks extends MinecraftWriteable<ClientBlocks, ClientBlocks> {
    public get Blocks() : ClientBlocks {
        return this.minecraftObj;
    }
    
    public override get Identifier(): string {
        return ""
    }

    protected override validate(): ClientBlocks {
        this.minecraftObj.format_version ??= "1.0.0";

        return this.minecraftObj;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        const response = {
            endpoint: `blocks`,
            response: {
                name: `${this.Shortname}`,
                data: this.encode(),
            },
        };

        return response;
    }
}