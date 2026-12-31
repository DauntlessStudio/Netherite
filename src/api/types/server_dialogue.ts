import type * as Generated from "./generated/server_dialogue.ts";
import type { Optional } from "./open.ts";

/**
 * An NPC dialogue file (`BP/dialogue/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_dialogue.ts`.
 */
export type ServerDialogueStrict = Generated.ServerDialogue;
/** An NPC dialogue file in which `format_version` may be left out (defaults to `1.17.0`). */
export type ServerDialogueLoose = Optional<Generated.ServerDialogue, "format_version">;
/** A dialogue scene, opened by its `scene_tag`. */
export type ServerDialogueScene = Generated.Scene;
/** A button in a dialogue scene. */
export type ServerDialogueButton = Generated.Button;
/** A raw text object, used for names and text that are translated. */
export type ServerDialogueRawText = Generated.RawText;
