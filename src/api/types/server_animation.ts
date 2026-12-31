import type * as Generated from "./generated/server_animation.ts";
import type { Optional } from "./open.ts";

/**
 * A behavior pack animation file (`BP/animations/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_animation.ts`.
 */
export type ServerAnimationStrict = Generated.ServerAnimation;
/** A behavior pack animation file in which `format_version` may be left out (defaults to `1.10.0`). */
export type ServerAnimationLoose = Optional<Generated.ServerAnimation, "format_version">;
/** The `animations` object, keyed by animation identifier (`animation.<name>`). */
export type ServerAnimations = Generated.AnimationsSchema;
/** A single animation. */
export type ServerAnimation = Generated.Animation;
/** An animation's `timeline`: the commands, events or Molang to run, keyed by time in seconds. */
export type ServerAnimationTimeline = Generated.Timeline;
