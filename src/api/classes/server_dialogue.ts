import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerDialogueLoose, ServerDialogueStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * NPC dialogue scenes. Writes `BP/dialogue/<subpath>/<name>.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerDialogue({
 *     "minecraft:npc_dialogue": {
 *         scenes: [{
 *             scene_tag: "$NAMESPACE_greeting",
 *             npc_name: "Guide",
 *             text: "Welcome!",
 *             buttons: [{ name: "Start", commands: ["/scriptevent $NAMESPACE:start"] }],
 *         }],
 *     },
 * }, "guide");
 * ```
 */
export class MinecraftServerDialogue extends MinecraftWriteable<ServerDialogueLoose, ServerDialogueStrict> {
    public get Dialogue(): ServerDialogueLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.name;
    }

    /**
     * @param obj The file's contents.
     * @param name The file name, without an extension.
     * @param subpath A directory inside `BP/dialogue` to write to.
     */
    constructor(obj: ServerDialogueLoose, protected readonly name: string, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerDialogueStrict {
        this.minecraftObj.format_version ??= "1.17.0";

        return this.minecraftObj as ServerDialogueStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/dialogue/${this.subpath}${this.name}.json`,
            response: {
                name: this.name,
                data: this.encode(),
            },
        };
    }
}
