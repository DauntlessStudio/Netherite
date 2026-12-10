import type * as Generated from "./generated/client_animation.ts";
import type { Optional } from "./open.ts";

/**
 * A client animation file (`RP/animations/*.anim.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_animation.ts`.
 */
export type ClientAnimationStrict = Generated.ClientAnimation;
/** A client animation file in which `format_version` and `animations` may be left out. */
export type ClientAnimationLoose = Optional<Generated.ClientAnimation, "format_version" | "animations">;
/** The `animations` object, keyed by animation identifier (`animation.<name>`). */
export type ClientAnimations = Generated.AnimationsSchema;
/** A single animation. */
export type ClientAnimation = Generated.Animation;
/** The `bones` object of an animation, keyed by bone name. */
export type ClientAnimationBones = Generated.Bones;
/** How a single bone is transformed during an animation. */
export type ClientAnimationBone = Generated.BoneTransformation;
/** A `[x, y, z]` bone position, each a number or Molang. */
export type ClientAnimationPosition = Generated.PositionArray;
/** A `[x, y, z]` bone rotation in degrees, each a number or Molang. */
export type ClientAnimationRotation = Generated.RotationArray;
/** A `[x, y, z]` bone scale, each a number or Molang. */
export type ClientAnimationScale = Generated.ScaleArray;
/** Makes a bone's rotation relative to the entity instead of the bone's parent. */
export type ClientAnimationRelativeTo = Generated.RelativeTo;
/** The `particle_effects` of an animation, keyed by time. */
export type ClientAnimationParticleEffects = Generated.ParticleEffects;
/** A particle effect played at a point in an animation. */
export type ClientAnimationParticleEffect = Generated.ParticleEffect;
/** The `sound_effects` of an animation, keyed by time. */
export type ClientAnimationSoundEffects = Generated.SoundEffect;
/** A sound effect played at a point in an animation. */
export type ClientAnimationSoundEffect = Generated.SoundEffect1;
/** The `timeline` of an animation: Molang to run, keyed by time. */
export type ClientAnimationTimeline = Generated.Timeline;
