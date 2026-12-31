/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/biomes/biomes.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * A minecraft identifier.
 */
export type Identifier = string;
export type Color = string | [number, number, number, ...number[]];
/**
 * A minecraft block reference.
 */
export type BlockReference = BlockIdentifier | BlockReference1;
/**
 * A minecraft block identifier.
 */
export type BlockIdentifier = string;
/**
 * Molang definition.
 */
export type Molang = string;
export type Transformation = string | (string | [] | [string] | [string, number])[];
/**
 * Controls the block types used for terrain generation.
 */
export type Builder = {
	noise_descriptor: NoiseDescriptor;
	/**
	 * The noise block specifiers defining which ranges of noise are associated with which blocks. The ranges provided are valid on the interval [-1, 1], and may overlap at their endpoints.
	 */
	noise_block_specifiers: {
		block?: BlockReference;
		/**
		 * The string identifier of the noise associated with this NoiseBlockSpecifier.
		 */
		noise?: string;
		range?: Range;
		/**
		 * The minimum sampled noise value associated with the provided Block.
		 */
		threshold?: number;
	}[];
	/**
	 * A list of blocks that the surface builder is not allowed to replace. Leaving this list empty or unspecified will allow the replacement of any (non-air) block type.
	 */
	non_replaceable_blocks?: BlockReference[];
};
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
/**
 * Controls the block types used for terrain generation.
 */
export type Builder1 =
	| {
			top_material: BlockReference;
			mid_material: BlockReference;
			sea_floor_material: BlockReference;
			foundation_material: BlockReference;
			sea_material: BlockReference;
			/**
			 * Controls how deep below the world water level the floor should occur.
			 */
			sea_floor_depth: number;
	  }
	| {
			top_material: BlockReference;
			mid_material: BlockReference;
			sea_floor_material: BlockReference;
			foundation_material: BlockReference;
			sea_material: BlockReference;
			/**
			 * Controls how deep below the world water level the floor should occur.
			 */
			sea_floor_depth: number;
			/**
			 * Controls the depth at which surface level blocks can be replaced with water for puddles. The number represents the number of blocks below sea level that we will go down to look for a surface block.
			 */
			max_puddle_depth_below_sea_level: number;
	  }
	| {
			top_material: BlockReference;
			mid_material: BlockReference;
			sea_floor_material: BlockReference;
			foundation_material: BlockReference;
			sea_material: BlockReference;
			/**
			 * Controls how deep below the world water level the floor should occur.
			 */
			sea_floor_depth: number;
			clay_material: BlockReference;
			hard_clay_material: BlockReference;
			/**
			 * Whether the mesa generates with pillars.
			 */
			bryce_pillars: boolean;
			/**
			 * Places coarse dirt and grass at high altitudes.
			 */
			has_forest: boolean;
	  }
	| {
			/**
			 * Materials used for the surface ceiling.
			 */
			ceiling_materials: BlockReference[];
			/**
			 * Materials used for the surface floor.
			 */
			floor_materials: BlockReference[];
			sea_material: BlockReference;
			foundation_material: BlockReference;
			beach_material?: BlockReference;
	  };

/**
 * The minecraft biome behavior specification.
 */
export interface ServerBiome {
	format_version: FormatVersion;
	"minecraft:biome": BiomeDefinition;
}
/**
 * A custom biome definition.
 */
export interface BiomeDefinition {
	description: BiomeDescription;
	components: Components;
}
/**
 * The description for this biome.
 */
export interface BiomeDescription {
	identifier: Identifier;
}
export interface Components {
	"minecraft:climate"?: Climate;
	"minecraft:creature_spawn_probability"?: CreatureSpawnProbability;
	"minecraft:humidity"?: Humidity;
	"minecraft:map_tints"?: MapTints;
	"minecraft:mountain_parameters"?: MountainParameters;
	"minecraft:multinoise_generation_rules"?: NetherGenerationRules;
	"minecraft:overworld_generation_rules"?: OverworldGenerationRules;
	"minecraft:overworld_height"?: OverworldHeight;
	"minecraft:partially_frozen"?: PartiallyFrozen;
	"minecraft:replace_biomes"?: ReplaceBiomes;
	"minecraft:subsurface_builder"?: SurfaceBuilder;
	"minecraft:surface_material_adjustments"?: SurfaceMaterialAdjustments;
	"minecraft:surface_builder"?: ComponentsSurfaceBuilder;
	"minecraft:tags"?: Tags;
	"minecraft:village_type"?: VillageType;
}
/**
 * Describes temperature, humidity, precipitation, etc.  Biomes without this component will have default values.
 */
export interface Climate {
	/**
	 * Amount that precipitation affects colors and block changes.
	 */
	downfall?: number;
	/**
	 * Minimum and maximum snow level, each multiple of 0.125 is another snow layer.
	 */
	snow_accumulation?: [] | [number] | [number, number];
	/**
	 * Temperature affects a variety of visual and behavioral things, including snow and ice placement, sponge drying, and sky color.
	 */
	temperature?: number;
}
/**
 * Probability that creatures will spawn within the biome when a chunk is generated.
 */
export interface CreatureSpawnProbability {
	/**
	 * Probabiltity between [0.0, 0.75] of creatures spawning within the biome on chunk generation.
	 */
	probability?: number;
}
/**
 * Forces a biome to ether always be humid or never humid. Humidity effects the spread chance, and spread rate of fire in the biome
 */
export interface Humidity {
	/**
	 * Whether or not the biome is humid.
	 */
	is_humid: boolean;
}
/**
 * Sets the color grass and foliage will be tinted by in this biome on the map.
 */
export interface MapTints {
	/**
	 * Controls whether the grass will use a custom tint color or a noise based tint color.
	 */
	grass: Tint | Noise;
	foliage?: Color;
}
export interface Tint {
	tint: Color;
	/**
	 * Controls the type of grass tint to use.
	 */
	type: "tint";
}
export interface Noise {
	/**
	 * Controls the type of grass tint to use.
	 */
	type: "noise";
}
/**
 * Noise parameters used to drive mountain terrain generation in Overworld.
 */
export interface MountainParameters {
	steep_material_adjustment?: SteepMaterialAdjustment;
	top_slide?: TopSlide;
}
/**
 * Defines surface material for steep slopes.
 */
export interface SteepMaterialAdjustment {
	material?: BlockReference;
	/**
	 * Enable for north-facing slopes.
	 */
	north_slopes?: boolean;
	/**
	 * Enable for south-facing slopes.
	 */
	south_slopes?: boolean;
	/**
	 * Enable for west-facing slopes.
	 */
	west_slopes?: boolean;
	/**
	 * Enable for east-facing slopes.
	 */
	east_slopes?: boolean;
}
export interface BlockReference1 {
	name?: BlockIdentifier;
	states?: States;
	tags?: Molang;
}
export interface States {
	/**
	 * The key of property is the name of the block state/property, the value must be the same as the block properties accepted values.
	 */
	[k: string]: boolean | number | string;
}
/**
 * Controls the density tapering that happens at the top of the world to prevent terrain from reaching too high.
 */
export interface TopSlide {
	/**
	 * If false, top slide will be disabled. If true, other parameters will be taken into account
	 */
	enabled: boolean;
}
/**
 * Controls how this biome is instantiated (and then potentially modified) during world generation of the nether.
 */
export interface NetherGenerationRules {
	/**
	 * Temperature with which this biome should selected, relative to other biomes.
	 */
	target_temperature?: number;
	/**
	 * Humidity with which this biome should selected, relative to other biomes.
	 */
	target_humidity?: number;
	/**
	 * Altitude with which this biome should selected, relative to other biomes.
	 */
	target_altitude?: number;
	/**
	 * Weirdness with which this biome should selected, relative to other biomes.
	 */
	target_weirdness?: number;
	/**
	 * Weight with which this biome should selected, relative to other biomes.
	 */
	weight?: number;
}
/**
 * Control how this biome is instantiated (and then potentially modified) during world generation of the overworld.
 */
export interface OverworldGenerationRules {
	hills_transformation?: Transformation;
	mutate_transformation?: Transformation;
	river_transformation?: Transformation;
	shore_transformation?: Transformation;
	/**
	 * Controls the world generation climate categories that this biome can spawn for. A single biome can be associated with multiple categories with different weightings.
	 */
	generate_for_climates?:
		[] | ["medium" | "warm" | "lukewarm" | "cold" | "frozen"] | ["medium" | "warm" | "lukewarm" | "cold" | "frozen", number][];
}
/**
 * Noise parameters used to drive terrain height in the Overworld.
 */
export interface OverworldHeight {
	/**
	 * Array of 2 Floats.
	 */
	noise_params?: [] | [number] | [number, number];
	/**
	 * Specifies a preset based on a built-in setting rather than manually using noise_params.
	 */
	noise_type?:
		| "default"
		| "default_mutated"
		| "river"
		| "ocean"
		| "deep_ocean"
		| "lowlands"
		| "taiga"
		| "mountains"
		| "highlands"
		| "extreme"
		| "less_extreme"
		| "beach"
		| "stone_beach"
		| "mushroom"
		| "swamp";
}
/**
 * Component will impact the temperature in a frozen biome, causing some areas to not be frozen. Ex: patchy ice, patchy snow
 */
export interface PartiallyFrozen {}
/**
 * Replaces a specified portion of one or more Minecraft biomes.
 */
export interface ReplaceBiomes {
	/**
	 * List of biome replacement configurations. Retroactively adding a new replacement to the front of this list will cause the world generation to change. Please add any new replacements to the end of the list.
	 */
	replacements: BiomeReplacement[];
}
/**
 * Represents the replacement information used to determine the placement of the overriding biome.
 */
export interface BiomeReplacement {
	/**
	 * Dimension in which this replacement can happen.
	 */
	dimension: "minecraft:overworld" | "minecraft:nether";
	/**
	 * Noise value used to determine whether or not the replacement is attempted, similar to a percentage. Must be in the range (0.0, 1.0].
	 */
	amount: number;
	/**
	 * Biomes that are going to be replaced by the overriding biome.
	 */
	targets: string[];
	/**
	 * Scaling value used to alter the frequency of replacement attempts. A lower frequency will mean a bigger contiguous biome area that occurs less often. A higher frequency will mean smaller contiguous biome areas that occur more often. Must be in the range (0.0, 100.0].
	 */
	noise_frequency_scale: number;
}
/**
 * Allows specifying a `minecraft:surface_builder` to be applied to biomes located underneath the Overworld's terrain surface
 */
export interface SurfaceBuilder {
	builder: Builder;
}
/**
 * The specification for the noise used by the surface builder.
 */
export interface NoiseDescriptor {
	/**
	 * Governs the attenuation of the first n octaves in the generated noise.
	 *
	 * @maxItems 100
	 */
	amplitudes: number[];
	/**
	 * Governs the general frequency characteristics of the generated noise. Lower value results in noise with lower frequency content.
	 */
	first_octave: number;
	/**
	 * The string used to initialize the noise. Has no impact on the qualitative aspects of the generated values.
	 */
	name: string;
}
/**
 * The range of sampled noise value associated with the provided Block.
 */
export interface Range {
	/**
	 * Minimum value.
	 */
	min: number;
	/**
	 * Maximum value.
	 */
	max: number;
}
/**
 * Specify fine-detail changes to blocks used in terrain generation (based on a noise function).
 */
export interface SurfaceMaterialAdjustments {
	/**
	 * All adjustments that match the column's noise values will be applied in the order listed.
	 */
	adjustments?: Adjustment[];
}
/**
 * The specific blocks used for this surface adjustment.
 */
export interface Adjustment {
	/**
	 * Defines a range of noise values [min, max] for which this adjustment should be applied.
	 */
	height_range?: [] | [MolangNumber] | [MolangNumber, MolangNumber];
	materials?: Materials;
	/**
	 * Defines a range of noise values [min, max] for which this adjustment should be applied.
	 */
	noise_range?: [] | [number] | [number, number];
	/**
	 * The scale to multiply by the position when accessing the noise value for the material adjustments.
	 */
	noise_frequency_scale?: number;
}
/**
 * The specific blocks used for this surface adjustment.
 */
export interface Materials {
	top_material?: BlockReference;
	mid_material?: BlockReference;
	sea_floor_material?: BlockReference;
	foundation_material?: BlockReference;
	sea_material?: BlockReference;
}
/**
 * Controls the materials used for terrain generation.
 */
export interface ComponentsSurfaceBuilder {
	builder: Builder1;
}
/**
 * Attach arbitrary string tags to this biome.
 */
export interface Tags {
	/**
	 * Array of string tags used by other systems such as entity spawning
	 */
	tags: string[];
}
/**
 * Determines the type of village for the biome.
 */
export interface VillageType {
	/**
	 * Village type
	 */
	type: "desert" | "ice" | "savanna" | "taiga" | "default";
}
