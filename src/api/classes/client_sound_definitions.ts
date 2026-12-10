import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientSoundDefinition, ClientSoundDefinitions } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

type SoundDefinitionsLoose = Partial<ClientSoundDefinitions>;

/**
 * Sound definitions, merged into `RP/sounds/sound_definitions.json` together with the project's and modules'
 * `sounds/sound_definitions.json` files. The project's own file wins on conflicts. A sound defined in more than one
 * source gets the `sounds` entries of all of them.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientSoundDefinitions()
 *     .addDefinition("mob.ghost.say", {
 *         category: "hostile",
 *         sounds: ["sounds/mob/ghost/say1", { name: "sounds/mob/ghost/say2", volume: 0.8 }],
 *     });
 * ```
 */
export class MinecraftClientSoundDefinitions extends MinecraftWriteable<SoundDefinitionsLoose, ClientSoundDefinitions> {
    public get SoundDefinitions(): SoundDefinitionsLoose {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return "";
    }

    constructor(obj: SoundDefinitionsLoose = {}) {
        super(obj);
    }

    /**
     * Adds a sound definition.
     * @param name The sound name, referenced from `sounds.json`, animations and scripts.
     * @param definition The sound's category, distances and files.
     */
    public addDefinition(name: string, definition: ClientSoundDefinition): this {
        return this.modify({ sound_definitions: { [name]: definition } });
    }

    protected override validate(): ClientSoundDefinitions {
        this.minecraftObj.format_version ??= "1.20.20";
        this.minecraftObj.sound_definitions ??= {};

        return this.minecraftObj as ClientSoundDefinitions;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: "sound_definitions",
            response: {
                name: "sound_definitions",
                data: this.encode(),
            },
        };
    }
}
