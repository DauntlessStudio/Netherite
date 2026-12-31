/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/fog/fog.json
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
 * A minecraft fog identifier.
 */
export type FogIdentifier = string;
export type UnitIntervalOrKeyframe =
	| {
			/**
			 * This interface was referenced by `undefined`'s JSON-Schema definition
			 * via the `patternProperty` "^\d*\.?\d+$".
			 */
			[k: string]: number;
	  }
	| number;
export type HeightOrKeyframe =
	| {
			/**
			 * This interface was referenced by `undefined`'s JSON-Schema definition
			 * via the `patternProperty` "^\d*\.?\d+$".
			 */
			[k: string]: number;
	  }
	| number;
export type ColorOrKeyframe =
	| {
			[k: string]: LightingColor;
	  }
	| LightingColor;
/**
 * The color of the light emitted by the block, in RGB format or hex format.
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^\d*\.?\d+$".
 */
export type LightingColor = string | [] | [number] | [number, number] | [number, number, number];
export type HeyneyOrKeyframe =
	| {
			[k: string]: HeyneyGreenSteinG;
	  }
	| HeyneyGreenSteinG;
/**
 * Controls the distribution of scattered light.
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^\d*\.?\d+$".
 */
export type HeyneyGreenSteinG = number;

/**
 * A rendering feature intended for obscuring the player's view distance, usually for colored atmospherics or for seamlessly occluding sharp boundaries such as unloaded chunks..
 */
export interface ClientFog {
	format_version?: FormatVersion;
	"minecraft:fog_settings"?: FogSettings;
}
/**
 * The definition of a single fog.
 */
export interface FogSettings {
	description?: Description;
	distance?: Distance;
	volumetric?: Volumetric;
}
/**
 * The identifying description of this fog settings.
 */
export interface Description {
	identifier?: FogIdentifier;
}
/**
 * The distance fog settings for different camera locations.
 */
export interface Distance {
	air?: DefaultFogSettings;
	weather?: DefaultFogSettings;
	water?: DefaultFogSettings;
	lava?: DefaultFogSettings;
	lava_resistance?: DefaultFogSettings;
	powder_snow?: DefaultFogSettings;
}
export interface DefaultFogSettings {
	/**
	 * The distance from the player that the fog will begin to appear. 'fog_start' must be less than or equal to 'fog_end'.
	 */
	fog_start: number;
	/**
	 * The distance from the player that the fog will become fully opaque. 'fog_end' must be greater than or equal to 'fog_start'.
	 */
	fog_end: number;
	/**
	 * The color that the fog will take on.
	 */
	fog_color: string;
	/**
	 * Determines how distance value is used. Fixed distance is measured in blocks. Dynamic distance is multiplied by the current render distance.
	 */
	render_distance_type: "fixed" | "render";
	transition_fog?: TransitionFog;
}
/**
 * Additional fog data which will slowly transition to the distance fog of current biome.
 */
export interface TransitionFog {
	init_fog: InitialFog;
	/**
	 * The minimum progress of fog transition.
	 */
	min_percent: number;
	/**
	 * The time takes to reach certain progress('mid_percent') of fog transition.
	 */
	mid_seconds: number;
	/**
	 * The progress of fog transition after 'mid_seconds' seconds.
	 */
	mid_percent: number;
	/**
	 * Total amount of time takes to complete fog transition.
	 */
	max_seconds: number;
}
/**
 * Initial fog that will slowly transition into water distance fog of the biome when player goes into water.
 */
export interface InitialFog {
	/**
	 * The color that the fog will take on.
	 */
	fog_color: string;
	/**
	 * The distance from the player that the fog will begin to appear. 'fog_start' must be less than or equal to 'fog_end'.
	 */
	fog_start: number;
	/**
	 * The distance from the player that the fog will become fully opaque. 'fog_end' must be greater than or equal to 'fog_start'.
	 */
	fog_end: number;
	/**
	 * Determines how distance value is used. Fixed distance is measured in blocks. Dynamic distance is multiplied by the current render distance.
	 */
	render_distance_type: "fixed" | "render";
}
/**
 * The volumetric fog settings.
 */
export interface Volumetric {
	density?: Density;
	media_coefficients?: MediaCoefficients;
	henyey_greenstein_g?: HenyeyGreensteinG;
}
/**
 * The density settings for different camera locations.
 */
export interface Density {
	air?: VolumeDensityObject;
	water?: VolumeDensityObject;
	lava?: VolumeDensityObject;
	lava_resistance?: VolumeDensityObject;
}
export interface VolumeDensityObject {
	max_density: UnitIntervalOrKeyframe;
	max_density_height?: HeightOrKeyframe;
	zero_density_height?: HeightOrKeyframe;
	/**
	 * When set to true, the density will be uniform across all heights.
	 */
	uniform?: boolean;
}
/**
 * The coefficient settings for the volumetric fog in different blocks.
 */
export interface MediaCoefficients {
	air?: VolumeMediaObject;
	water?: VolumeMediaObject;
	cloud?: VolumeMediaObject;
}
export interface VolumeMediaObject {
	absorption?: ColorOrKeyframe;
	scattering?: ColorOrKeyframe;
}
/**
 * These are used to determine the distribution of scattered light in different mediums.
 */
export interface HenyeyGreensteinG {
	air?: Air;
	water?: Water;
}
/**
 * Used when light is passing through air.
 */
export interface Air {
	henyey_greenstein_g?: HeyneyOrKeyframe;
}
/**
 * Used when light is passing through water.
 */
export interface Water {
	henyey_greenstein_g?: HeyneyOrKeyframe;
}
