import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import type { ClientParticle, ClientParticleStrict } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A class for creating and working with particle effects. Writes `RP/particles/<subpath>/<name>.particle.json`.
 *
 * @example
 * ```ts
 * new netherite.MinecraftClientParticle({
 *     particle_effect: {
 *         description: {
 *             identifier: "sparkle", // becomes $NAMESPACE:sparkle
 *             basic_render_parameters: { material: "particles_alpha", texture: "textures/particle/particles" },
 *         },
 *         components: {
 *             "minecraft:emitter_rate_instant": { num_particles: 10 },
 *             "minecraft:emitter_lifetime_once": { active_time: 1 },
 *         },
 *     },
 * });
 * ```
 */
export class MinecraftClientParticle extends MinecraftWriteable<ClientParticle, ClientParticleStrict> {
    public get Particle(): ClientParticle {
        return this.minecraftObj;
    }

    public get Identifier(): string {
        return this.minecraftObj.particle_effect?.description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ClientParticle, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ClientParticleStrict {
        const description = this.minecraftObj.particle_effect?.description;

        if (!description?.identifier) {
            throw new Error("Particle identifier is required (particle_effect.description.identifier)");
        }

        if (!description.basic_render_parameters) {
            throw new Error(`Particle ${description.identifier} requires particle_effect.description.basic_render_parameters`);
        }

        if (!description.identifier.includes(":")) {
            description.identifier = `$NAMESPACE:${description.identifier}`;
        }

        this.minecraftObj.format_version ??= "1.10.0";

        return this.minecraftObj as ClientParticleStrict;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: `RP/particles/${this.subpath}${this.Shortname}.particle.json`,
            response: {
                name: this.Shortname,
                data: this.encode(),
            },
        };
    }
}
