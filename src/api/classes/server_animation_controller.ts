import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ServerAnimationControllerLoose, ServerAnimationControllerStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Behavior pack animation controllers. Writes `BP/animation_controllers/<subpath>/<name>.ac.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftServerAnimationController({
 *     animation_controllers: {
 *         "controller.animation.$NAMESPACE.blocky": {
 *             initial_state: "default",
 *             states: {
 *                 default: { transitions: [{ landed: "query.is_on_ground" }] },
 *                 landed: { on_entry: ["/playsound random.anvil_land @a ~~~"], transitions: [{ default: "!query.is_on_ground" }] },
 *             },
 *         },
 *     },
 * }, "blocky");
 * ```
 */
export class MinecraftServerAnimationController extends MinecraftWriteable<ServerAnimationControllerLoose, ServerAnimationControllerStrict> {
    public get AnimationController(): ServerAnimationControllerLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.name;
    }

    /**
     * @param obj The file's contents.
     * @param name The file name, without an extension.
     * @param subpath A directory inside `BP/animation_controllers` to write to.
     */
    constructor(obj: ServerAnimationControllerLoose, protected readonly name: string, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerAnimationControllerStrict {
        this.minecraftObj.format_version ??= "1.10.0";

        return this.minecraftObj as ServerAnimationControllerStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `BP/animation_controllers/${this.subpath}${this.name}.ac.json`,
            response: {
                name: this.name,
                data: this.encode(),
            },
        };
    }
}
