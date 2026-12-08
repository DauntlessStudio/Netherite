import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientBlockSound, ClientEntitySound, ClientSoundEvent, ClientSounds } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Sound events, merged into `RP/sounds.json` together with the project's and modules' `sounds.json` files. The
 * project's own file wins on conflicts.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientSounds()
 *     .addEntitySounds("$NAMESPACE:ghost", { volume: 1, pitch: [0.8, 1.2], events: { ambient: "mob.ghost.say" } })
 *     .addEventSound("ambient.ghost", { sound: "ambient.ghost", volume: 0.5 });
 * ```
 */
export class MinecraftClientSounds extends MinecraftWriteable<ClientSounds, ClientSounds> {
    public get Sounds(): ClientSounds {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return "";
    }

    constructor(obj: ClientSounds = {}) {
        super(obj);
    }

    /**
     * Adds an entity's sound set under `entity_sounds.entities`.
     * @param entity The entity identifier, for example `$NAMESPACE:ghost`.
     * @param sound The entity's volume, pitch and events.
     */
    public addEntitySounds(entity: string, sound: ClientEntitySound): this {
        return this.modify({ entity_sounds: { entities: { [entity]: sound } } });
    }

    /**
     * Adds a block sound set under `block_sounds`, which blocks reference by name from `blocks.json`.
     * @param name The block sound name.
     * @param sound The block sound's volume, pitch and events.
     */
    public addBlockSounds(name: string, sound: ClientBlockSound): this {
        return this.modify({ block_sounds: { [name]: sound } });
    }

    /**
     * Adds a sound under `individual_event_sounds.events`.
     * @param event The event name.
     * @param sound A `sound_definitions.json` name, or `{ sound, volume, pitch }`.
     */
    public addEventSound(event: string, sound: ClientSoundEvent): this {
        return this.modify({ individual_event_sounds: { events: { [event]: sound } } });
    }

    /**
     * Adds a sound under `individual_named_sounds.sounds`.
     * @param name The sound name.
     * @param sound A `sound_definitions.json` name, or `{ sound, volume, pitch }`.
     */
    public addNamedSound(name: string, sound: ClientSoundEvent): this {
        return this.modify({ individual_named_sounds: { sounds: { [name]: sound } } });
    }

    protected override validate(): ClientSounds {
        return this.minecraftObj;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: "sounds",
            response: {
                name: "sounds",
                data: this.encode(),
            },
        };
    }
}
