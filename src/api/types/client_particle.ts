import type * as Generated from "./generated/particle.ts";

/**
 * A particle effect file (`RP/particles/*.json`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/particle.ts`.
 */
export type ClientParticle = Generated.Particle;
/** The `particle_effect` object of a particle file. */
export type ClientParticleEffect = Generated.ParticleEffect;
/** The `particle_effect.components` of a particle file. */
export type ClientParticleComponents = Generated.Components;
/** A particle curve, exposed to Molang as a variable of the same name. */
export type ClientParticleCurve = Generated.Curve;

/** A particle file with `format_version` and `particle_effect` required, as written to the pack. */
export type ClientParticleStrict = Required<Pick<ClientParticle, "format_version">> & {
    particle_effect: ClientParticleEffect & { description: Generated.Description };
};
