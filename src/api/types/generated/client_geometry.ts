/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/models/entity/model_entity.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

export type ClientGeometry = Geometry1210;
/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * Molang definition.
 */
export type Molang = string;
export type Uv = [] | [number] | [number, number];

/**
 * The minecraft resourcepack model schema for 1.21.0
 */
export interface Geometry1210 {
	/**
	 * UNDOCUMENTED.
	 */
	debug?: boolean;
	format_version: FormatVersion;
	/**
	 * The collection of geometries.
	 *
	 * @minItems 1
	 */
	"minecraft:geometry": [Model, ...Model[]];
}
/**
 * Model specification.
 */
export interface Model {
	description: Description;
	/**
	 * Bones define the `skeleton` of the mob: the parts that can be animated, and to which geometry and other bones are attached.
	 */
	bones?: {
		binding?: Molang;
		/**
		 * This is the list of cubes associated with this bone.
		 */
		cubes?: {
			/**
			 * Grow this box by this additive amount in all directions (in model space units), this field overrides the bone's inflate field for this cube only.
			 */
			inflate?: number;
			/**
			 * Mirrors this cube about the unrotated x axis (effectively flipping the east / west faces), overriding the bone's `mirror` setting for this cube.
			 */
			mirror?: boolean;
			/**
			 * @minItems 3
			 * @maxItems 3
			 */
			origin?: [number, number, number, ...number[]];
			/**
			 * If this field is specified, rotation of this cube occurs around this point, otherwise its rotation is around the center of the box. Note that in 1.12 this is flipped upside-down, but is fixed in 1.14.
			 */
			pivot?: [] | [number] | [number, number] | [number, number, number];
			/**
			 * UNDOCUMENTED.
			 */
			reset?: boolean;
			/**
			 * @minItems 3
			 * @maxItems 3
			 */
			rotation?: [number, number, number, ...number[]];
			/**
			 * The cube extends this amount relative to its origin (in model space units).
			 */
			size?: [] | [number] | [number, number] | [number, number, number];
			/**
			 * This is an alternate per-face uv mapping which specifies each face of the cube. Omitting a face will cause that face to not get drawn.
			 */
			uv?:
				| {
						north?: DirectionUv;
						south?: DirectionUv;
						east?: DirectionUv;
						west?: DirectionUv;
						up?: DirectionUv;
						down?: DirectionUv;
				  }
				| []
				| [number]
				| [number, number];
		}[];
		debug?: boolean;
		/**
		 * Grow this box by this additive amount in all directions (in model space units).
		 */
		inflate?: number;
		/**
		 * This is a list of locators associated with this bone. A locator is a point in model space that tracks a particular bone as the bone animates (by maintaining it's relationship to the bone through the animation).
		 */
		locators?: {
			[k: string]:
				| {
						/**
						 * Position of the locator in model space.
						 *
						 * @minItems 3
						 * @maxItems 3
						 */
						offset: [number, number, number, ...number[]];
						/**
						 * Rotation of the locator in model space.
						 *
						 * @minItems 3
						 * @maxItems 3
						 */
						rotation: [number, number, number, ...number[]];
						/**
						 * Discard scale inherited from parent bone.
						 */
						ignore_inherited_scale?: boolean;
				  }
				| [number, number, number, ...number[]];
		};
		/**
		 * Mirrors the UV's of the unrotated cubes along the x axis, also causes the east/west faces to get flipped.
		 */
		mirror?: boolean;
		/**
		 * Animation files refer to this bone via this identifier.
		 */
		name: string;
		/**
		 * Bone that this bone is relative to. If the parent bone moves, this bone will move along with it.
		 */
		parent?: string;
		/**
		 * The bone pivots around this point (in model space units).
		 */
		pivot?: [] | [number] | [number, number] | [number, number, number];
		/**
		 * A triangle or quad mesh object. Can be used in conjunction with cubes and texture geometry.
		 */
		poly_mesh?: {
			/**
			 * If true, UVs are assumed to be [0-1]. If false, UVs are assumed to be [0-texture_width] and [0-texture_height] respectively.
			 */
			normalized_uvs?: boolean;
			/**
			 * Vertex normals. Can be either indexed via the `polys` section, or be a quad-list if mapped 1-to-1 to the positions and UVs sections.
			 */
			normals?: [number, number, number, ...number[]][];
			polys:
				| ("tri_list" | "quad_list")
				| [[number, number, number], [number, number, number], [number, number, number], ...[number, number, number][]][];
			positions?: [number, number, number, ...number[]][];
			/**
			 * Vertex UVs. Can be either indexed via the `polys` section, or be a quad-list if mapped 1-to-1 to the positions and normals sections.
			 */
			uvs?: [number, number, ...number[]][];
		};
		render_group_id?: number;
		/**
		 * This is the initial rotation of the bone around the pivot, pre-animation (in degrees, x-then-y-then-z order).
		 */
		rotation?: [] | [number] | [number, number] | [number, number, number];
		/**
		 * Adds a mesh to the bone's geometry by converting texels in a texture into boxes.
		 */
		texture_meshes?: {
			/**
			 * The pivot point on the texture (in *texture space* not entity or bone space) of the texture geometry.
			 *
			 * @minItems 3
			 * @maxItems 3
			 */
			local_pivot?: [number, number, number, ...number[]];
			/**
			 * The position of the pivot point after rotation (in *entity space* not texture or bone space) of the texture geometry.
			 *
			 * @minItems 3
			 * @maxItems 3
			 */
			position?: [number, number, number, ...number[]];
			/**
			 * The rotation (in degrees) of the texture geometry relative to the offset.
			 *
			 * @minItems 3
			 * @maxItems 3
			 */
			rotation?: [number, number, number, ...number[]];
			/**
			 * The scale (in degrees) of the texture geometry relative to the offset.
			 *
			 * @minItems 3
			 * @maxItems 3
			 */
			scale?: [number, number, number, ...number[]];
			/**
			 * The friendly-named texture to use.
			 */
			texture: string;
			/**
			 * Controls how geometry depth relates to texture resolution
			 */
			use_pixel_depth?: boolean;
		}[];
	}[];
	/**
	 * UNDOCUMENTED.
	 */
	cape?: string;
	item_display_transforms?: ItemDisplayTransforms;
}
/**
 * The descriptions of the geometry.
 */
export interface Description {
	/**
	 * Entity definition and Client Block definition files refer to this geometry via this identifier.
	 */
	identifier: string;
	/**
	 * Assumed width in texels of the texture that will be bound to this geometry.
	 */
	texture_width?: number;
	/**
	 * Assumed height in texels of the texture that will be bound to this geometry.
	 */
	texture_height?: number;
	/**
	 * Offset of the visibility bounding box from the entity location point (in model space units).
	 *
	 * @minItems 3
	 * @maxItems 3
	 */
	visible_bounds_offset?: [number, number, number, ...number[]];
	/**
	 * Width of the visibility bounding box (in model space units).
	 */
	visible_bounds_width?: number;
	/**
	 * Height of the visible bounding box (in model space units).
	 */
	visible_bounds_height?: number;
}
export interface DirectionUv {
	uv?: Uv;
	uv_size?: Uv;
	/**
	 * Specifies the UV's for the face that stretches.
	 */
	material_instance?: string;
	/**
	 * Specifies an optional rotation for the specified UV rect in 90-degree clockwise increments before applying it to a geometry cube face. If not specified, no rotation will be applied.
	 */
	uv_rotation?: 90 | 180 | 270;
}
export interface ItemDisplayTransforms {
	gui?: DisplayTransform;
	firstperson_righthand?: DisplayTransform;
	firstperson_lefthand?: DisplayTransform;
	thirdperson_righthand?: DisplayTransform;
	thirdperson_lefthand?: DisplayTransform;
	ground?: DisplayTransform;
	fixed?: DisplayTransform;
	head?: DisplayTransform;
	embedded?: DisplayTransform;
	shelf?: DisplayTransform;
	[k: string]: unknown;
}
export interface DisplayTransform {
	[k: string]: unknown;
}
