/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/render_controllers/render_controllers.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
export type Color1 = number | string;
/**
 * Molang definition.
 */
export type Molang = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;

/**
 * A collection of render controllers to apply.
 */
export interface ClientRenderController {
	format_version?: FormatVersion;
	render_controllers?: RenderControllers;
}
/**
 * The collection of render controllers, each property is the identifier of a render controller.
 */
export interface RenderControllers {
	[k: string]: RenderController;
}
/**
 * A single render_controller.
 */
export interface RenderController {
	arrays?: Arrays;
	color?: Color;
	/**
	 * Whenever or not to apply enviroment lighting to this object.
	 */
	filter_lighting?: boolean;
	geometry: Molang;
	/**
	 * Whenever or not to apply enviroment lighting to this object.
	 */
	ignore_lighting?: boolean;
	is_hurt_color?: IsHurtColor;
	light_color_multiplier?: MolangNumber;
	/**
	 * The specification where to apply materials to.
	 *
	 * @minItems 1
	 */
	materials: [Materials1, ...Materials1[]];
	on_fire_color?: OnFireColor;
	overlay_color?: OverlayColor;
	/**
	 * Determines what part of the object to show or hide.
	 *
	 * @minItems 1
	 */
	part_visibility?: [PartVisibility, ...PartVisibility[]];
	/**
	 * Whenever or not to rebuild the animation matrices.
	 */
	rebuild_animation_matrices?: boolean;
	/**
	 * The texture to apply, multiple texture can be used as to create an overlay effect, a specific material is required though.
	 *
	 * @minItems 1
	 */
	textures?: [Molang, ...Molang[]];
	uv_anim?: UvAnim;
}
/**
 * A collection of definition of arrays.
 */
export interface Arrays {
	geometries?: Geometries;
	materials?: Materials;
	textures?: Textures;
}
/**
 * A collection of Geometry array.
 */
export interface Geometries {
	/**
	 * A geometry array definition.
	 */
	[k: string]: string[];
}
/**
 * A collection of materials array.
 */
export interface Materials {
	/**
	 * A material array definition.
	 */
	[k: string]: string[];
}
/**
 * A collection of texture array.
 */
export interface Textures {
	/**
	 * Textures.
	 */
	[k: string]: string[];
}
/**
 * The color to apply.
 */
export interface Color {
	r?: Color1;
	g?: Color1;
	b?: Color1;
	a?: Color1;
}
/**
 * The color to overlay on the entity when hurt.
 */
export interface IsHurtColor {
	r?: Color1;
	g?: Color1;
	b?: Color1;
	a?: Color1;
}
/**
 * The definitions of what material to apply to what set of bones, can be done through specific names, or patterns using * as a wildcard.
 */
export interface Materials1 {
	/**
	 * The material to apply, or patterns using * as a wildcard.
	 */
	[k: string]: string;
}
/**
 * The color that will be overlayed when the object is on fire.
 */
export interface OnFireColor {
	r?: Color1;
	g?: Color1;
	b?: Color1;
	a?: Color1;
}
/**
 * The color to put over the object.
 */
export interface OverlayColor {
	r?: Color1;
	g?: Color1;
	b?: Color1;
	a?: Color1;
}
/**
 * The object that describe different bone visibility.
 */
export interface PartVisibility {
	[k: string]: string | boolean | number;
}
/**
 * The UV animation to apply to the render texture.
 */
export interface UvAnim {
	/**
	 * The offset to apply the UV, this will cause the texture on the object to shift by said amount, can be molang. The value for how much to offset is usually specified between 0 and 1
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	offset: [MolangNumber, MolangNumber, ...MolangNumber[]];
	/**
	 * The scale to apply to the texture, this will cause texture to seem to grow and shrink if done per frame.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	scale: [MolangNumber, MolangNumber, ...MolangNumber[]];
}
