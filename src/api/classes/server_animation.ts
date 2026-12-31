import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerAnimationLoose, ServerAnimationStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Behavior pack animations, which run commands and events on a timeline. Writes `BP/animations/<subpath>/<name>.anim.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerAnimation({
 *     animations: {
 *         "animation.$NAMESPACE.blocky.pulse": {
 *             loop: true,
 *             animation_length: 2,
 *             timeline: { "0.0": "/particle minecraft:heart_particle ~~1~", "1.0": ["@s $NAMESPACE:pulse"] },
 *         },
 *     },
 * }, "blocky");
 * ```
 */
export class MinecraftServerAnimation extends MinecraftWriteable<ServerAnimationLoose, ServerAnimationStrict> {
    public get Animation(): ServerAnimationLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.name;
    }

    /**
     * @param obj The file's contents.
     * @param name The file name, without an extension.
     * @param subpath A directory inside `BP/animations` to write to.
     */
    constructor(obj: ServerAnimationLoose, protected readonly name: string, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerAnimationStrict {
        this.minecraftObj.format_version ??= "1.10.0";

        return this.minecraftObj as ServerAnimationStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/animations/${this.subpath}${this.name}.anim.json`,
            response: {
                name: this.name,
                data: this.encode(),
            },
        };
    }
}
