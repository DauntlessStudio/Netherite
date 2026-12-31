/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/biomes/biomes.json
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
 * Minecraft client_biome files define client-side settings for biomes in resource packs. This is the new preferred location for per-biome settings that used to be in biomes_client.json.
 */
export interface ClientBiome {
	format_version: FormatVersion;
	"minecraft:client_biome": ClientBiomeDefinitions;
}
/**
 * A client biome definition.
 */
export interface ClientBiomeDefinitions {
	description: ClientBiomeDescription;
	components: Components;
}
/**
 * Contains non-component settings for a Client Biome.
 */
export interface ClientBiomeDescription {
	/**
	 * The name of the Client Biome, used by other features like the '/locate biome' command. Must match the name of a Biome defined by the game or a behavior pack.
	 */
	identifier: string;
}
/**
 * Any components that this Client Biome uses.
 */
export interface Components {
	"minecraft:ambient_sounds"?: AmbientSounds;
	"minecraft:atmosphere_identifier"?: AtmosphereIdentifier;
	"minecraft:biome_music"?: BiomeMusic;
	"minecraft:color_grading_identifier"?: ColorGradingIdentifier;
	"minecraft:cubemap_identifier"?: CubemapIdentifier;
	"minecraft:dry_foliage_color"?: DryFoliageColor;
	"minecraft:fog_appearance"?: FogAppearance;
	"minecraft:foliage_appearance"?: FoliageAppearance;
	"minecraft:grass_appearance"?: GrassAppearance;
	"minecraft:lighting_identifier"?: LightingIdentifier;
	"minecraft:sky_color"?: SkyColor;
	"minecraft:precipitation"?: Precipitation;
	"minecraft:water_appearance"?: WaterAppearance;
	"minecraft:water_identifier"?: WaterIdentifier;
}
/**
 * Sets the ambient sounds for the biome. These sounds must be in the 'individual_named_sounds' in a 'sounds.json' file.
 */
export interface AmbientSounds {
	/**
	 * Named sound that occasionally plays at the listener position.
	 */
	addition?: string | SoundAddition;
	/**
	 * Named sound that loops while the listener position is inside the biome.
	 */
	loop?: string;
	/**
	 * Named sound that rarely plays at a nearby air block position when the light level is low.
	 */
	mood?: string;
	underwater_addition?: SoundAddition;
	/**
	 * Named sound that loops while the listener position is inside the biome and underwater.
	 */
	underwater_loop?: string;
	/**
	 * Named sound that rarely plays at a nearby water block position when the light level is low.
	 */
	underwater_mood?: string;
}
export interface SoundAddition {
	/**
	 * Name of the sound asset to play
	 */
	asset?: string;
	/**
	 * Probability of the sound playing each interval, between 0.0 and 1.0
	 */
	chance?: number;
}
/**
 * Set the atmosphere settings used during deferred rendering.
 * Biomes without this component will have default atmosphere settings.
 */
export interface AtmosphereIdentifier {
	/**
	 * Identifier of atmosphere definition to use
	 */
	atmosphere_identifier: string;
}
/**
 * Affects how music plays within the biome.
 */
export interface BiomeMusic {
	/**
	 * Music to be played when inside this biome. If left off or not found the default music will be determined by the dimension. Empty string will result in no music.
	 */
	music_definition?: string;
	/**
	 * Enables underwater music
	 */
	underwater_music?: boolean;
	/**
	 * Multiplier temporarily and gradually applied to music volume when within this biome.
	 */
	volume_multiplier?: number;
}
/**
 * Set the color_grading settings used during deferred rendering.
 * Biomes without this component will have default color_grading settings.
 */
export interface ColorGradingIdentifier {
	/**
	 * Identifier of color_grading definition to use
	 */
	color_grading_identifier: string;
}
/**
 * Set the identifier used for cubemap in Vibrant Visuals mode. Identifiers must resolve to identifiers in valid Cubemap JSON schemas under the "cubemaps" directory. Biomes without this component will have default cubemap settings.
 */
export interface CubemapIdentifier {
	/**
	 * Identifier of cubemap definition to use
	 */
	cubemap_identifier: string;
}
/**
 * Set the dry foliage color used during rendering. Biomes without this component will have default dry foliage color behavior.
 */
export interface DryFoliageColor {
	/**
	 * RGB color of dry foliage
	 */
	color: string | [] | [number] | [number, number] | [number, number, number];
}
/**
 * Set the fog settings used during rendering. Biomes without this component will have default fog settings.
 */
export interface FogAppearance {
	/**
	 * Identifier of fog definition to use.
	 */
	fog_identifier: string;
}
/**
 * Set the foliage color or color map used during rendering. Biomes without this component will have default foliage appearance.
 */
export interface FoliageAppearance {
	/**
	 * RGB color of foliage, or a Foliage Color Map object.
	 */
	color:
		| string
		| [number, number, number, ...number[]]
		| {
				/**
				 * Color map from textures/colormap to determine color of foliage.
				 */
				color_map: "birch" | "evergreen" | "foliage" | "mangrove_swamp_foliage" | "swamp_foliage";
		  };
}
/**
 * Set the grass color or color map used during rendering. Biomes without this component will have default grass appearance.
 */
export interface GrassAppearance {
	/**
	 * RGB color of grass, or a Grass Color Map object.
	 */
	color?:
		| string
		| [number, number, number, ...number[]]
		| {
				/**
				 * Color map from textures/colormap to determine color of grass.
				 */
				color_map: "grass" | "swamp_grass";
		  };
	/**
	 * Adds a shading effect to the grass as if there was a roof.
	 */
	grass_is_shaded?: boolean;
}
/**
 * Set the lighting settings used during deferred rendering.
 * Biomes without this component will have default lighting settings.
 */
export interface LightingIdentifier {
	/**
	 * Identifier of lighting definition to use
	 */
	lighting_identifier: string;
}
/**
 * Set the sky color used during rendering. Biomes without this component will have default sky color behavior.
 */
export interface SkyColor {
	/**
	 * RGB color of the sky.
	 */
	sky_color: string;
}
/**
 * Describes the visuals for a biome's precipitation. Biomes without this component will have default values. At most one precipitation type can be set for a biome.
 */
export interface Precipitation {
	/**
	 * Density of ash precipitation visuals.
	 */
	ash?: number;
	/**
	 * Density of blue spore precipitation visuals.
	 */
	blue_spores?: number;
	/**
	 * Density of blue spore precipitation visuals.
	 */
	red_spores?: number;
	/**
	 * Density of white ash precipitation visuals.
	 */
	white_ash?: number;
}
/**
 * Set the water surface color used during rendering. Biomes without this component will have default water surface color behavior.
 */
export interface WaterAppearance {
	/**
	 * RGB color of the water surface.
	 */
	surface_color?: string;
	/**
	 * Opacity of the water surface (0 for invisible and 1 for opaque)
	 */
	surface_opacity?: number;
}
/**
 * Set the water settings used during deferred rendering.
 * Biomes without this component will have default water settings.
 */
export interface WaterIdentifier {
	/**
	 * Identifier of water definition to use
	 */
	water_identifier: string;
}
