import type * as Generated from "./generated/client_render_controller.ts";
import type { Optional } from "./open.ts";

/**
 * A render controller file (`RP/render_controllers/*.rc.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/client_render_controller.ts`.
 */
export type ClientRenderControllerStrict = Required<Generated.ClientRenderController>;
/** A render controller file in which `format_version` and `render_controllers` may be left out. */
export type ClientRenderControllerLoose = Optional<ClientRenderControllerStrict, "format_version" | "render_controllers">;
/** The `render_controllers` object, keyed by controller identifier (`controller.render.<name>`). */
export type ClientRenderControllers = Generated.RenderControllers;
/** A single render controller. */
export type ClientRenderController = Generated.RenderController;
/** The `arrays` of a render controller: named lists of geometries, materials and textures. */
export type ClientRenderControllerArrays = Generated.Arrays;
/** A `materials` entry: `{ bone: material }`, where `*` matches every bone. */
export type ClientRenderControllerMaterial = Generated.Materials1;
/** A `part_visibility` entry: `{ bone: boolean | molang }`, where `*` matches every bone. */
export type ClientRenderControllerPartVisibility = Generated.PartVisibility;
/** An RGBA color, each channel a number or Molang. Used by `color`, `is_hurt_color`, `on_fire_color` and `overlay_color`. */
export type ClientRenderControllerColor = Generated.Color;
/** A texture UV animation. */
export type ClientRenderControllerUvAnim = Generated.UvAnim;
