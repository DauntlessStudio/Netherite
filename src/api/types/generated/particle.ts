/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/particles/particles.json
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
 * The minecraft particle identifier.
 */
export type ParticleIdentifier = string;
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
/**
 * Molang definition.
 */
export type Molang = string;
/**
 * A minecraft block identifier.
 */
export type BlockIdentifier = string;
/**
 * UNDOCUMENTED.
 */
export type ParticleExpireIfNotInBlocksComponentFor1100 = BlockIdentifier[];
/**
 * UNDOCUMENTED.
 */
export type ComponentsParticleExpireIfNotInBlocksComponentFor1100 = BlockIdentifier[];
/**
 * UNDOCUMENTED.
 */
export type ParticleInitialSpeedComponentFor1100 =
	MolangNumber | [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
/**
 * A*x + B*y + C*z + D = 0
 * with the parameters being [ A, B, C, D ].
 */
export type ParticleKillPlaneComponentFor1100 =
	| []
	| [MolangNumber]
	| [MolangNumber, MolangNumber]
	| [MolangNumber, MolangNumber, MolangNumber]
	| [MolangNumber, MolangNumber, MolangNumber, MolangNumber];

/**
 * A particle definition file.
 */
export interface Particle {
	format_version?: FormatVersion;
	particle_effect?: ParticleEffect;
}
/**
 * UNDOCUMENTED: particle effect.
 */
export interface ParticleEffect {
	description?: Description;
	curves?: Curves;
	components?: Components;
	events?: Events1;
}
/**
 * UNDOCUMENTED: description.
 */
export interface Description {
	identifier: ParticleIdentifier;
	basic_render_parameters: BasicRenderParameters;
}
/**
 * UNDOCUMENTED: basic render parameters.
 */
export interface BasicRenderParameters {
	/**
	 *  Minecraft material to use for emitter.
	 */
	material?: string;
	/**
	 * Minecraft texture to use for emitter.
	 */
	texture?: string;
}
/**
 * Curves are interpolation values, with inputs from 0 to 1, and outputs based on the curve. The result of the curve is a Molang variable of the same name that can be referenced in Molang in components. For each rendering frame for each particle, the curves are evaluated and the result is placed in a Molang variable of the name of the curve.
 */
export interface Curves {
	[k: string]: Curve;
}
/**
 * The curve definitions, conists out of a couple of nodes.
 */
export interface Curve {
	input?: MolangNumber;
	/**
	 * Control nodes for curve.  These are assumed to be equally, used Object for bezier_chain
	 */
	nodes?:
		| [MolangNumber, ...MolangNumber[]]
		| {
				[k: string]: {};
		  };
	/**
	 * The type of curve.
	 */
	type?: "linear" | "bezier" | "bezier_chain" | "catmull_rom";
	horizontal_range?: MolangNumber;
}
/**
 * The particle components.
 */
export interface Components {
	"minecraft:emitter_initialization"?: EmitterInitializationComponentFor1100;
	"minecraft:emitter_lifetime_events"?: EmitterLifetimeEventsComponentFor1100;
	"minecraft:emitter_lifetime_expression"?: EmitterRateManualComponent1100;
	"minecraft:emitter_lifetime_once"?: EmitterLifetimeOnceComponentFor1100;
	"minecraft:emitter_lifetime_looping"?: EmitterLifetimeLoopingComponentFor1100;
	"minecraft:emitter_local_space"?: EmitterLocalSpaceComponentFor1100;
	"minecraft:emitter_rate_instant"?: EmitterRateInstantComponentFor1100;
	"minecraft:emitter_rate_manual"?: EmitterRateManualComponentFor1100;
	"minecraft:emitter_rate_steady"?: EmitterRateSteadyComponentFor1100;
	"minecraft:emitter_shape_box"?: EmitterShapeBoxComponentFor1100;
	"minecraft:emitter_shape_custom"?: EmitterShapeCustomComponentFor1100;
	"minecraft:emitter_shape_disc"?: EmitterShapeDiscComponentFor1100;
	"minecraft:emitter_shape_entity_aabb"?: EmitterShapeEntityAabbComponentFor1100;
	"minecraft:emitter_shape_point"?: EmitterShapePointComponentFor1100;
	"minecraft:emitter_shape_sphere"?: EmitterShapeSphereComponentFor1100;
	"minecraft:particle_appearance_billboard"?: ParticleAppearanceBillboardComponentFor1100;
	"minecraft:particle_appearance_tinting"?: ParticleAppearanceTintingComponentFor1100;
	"minecraft:particle_appearance_lighting"?: ParticleAppearanceLightingComponentFor1100;
	"minecraft:particle_expire_if_not_in_blocks"?: ParticleExpireIfNotInBlocksComponentFor1100;
	"minecraft:particle_expire_if_in_blocks"?: ComponentsParticleExpireIfNotInBlocksComponentFor1100;
	"minecraft:particle_initialization"?: ParticleInitializationComponentFor1100;
	"minecraft:particle_initial_speed"?: ParticleInitialSpeedComponentFor1100;
	"minecraft:particle_initial_spin"?: ParticleInitialSpinComponentFor1100;
	"minecraft:particle_lifetime_expression"?: ParticleLifetimeExpressionComponentFor1100;
	"minecraft:particle_lifetime_events"?: ParticleLifetimeEventsComponentFor1100;
	"minecraft:particle_kill_plane"?: ParticleKillPlaneComponentFor1100;
	"minecraft:particle_motion_collision"?: ParticleMotionCollisionComponentFor1100;
	"minecraft:particle_motion_dynamic"?: ParticleMotionDynamicComponentFor1100;
	"minecraft:particle_motion_parametric"?: ParticleMotionParametricComponentFor1100;
}
/**
 * This component allows the emitter to run some Molang at creation, primarily to populate any Molang variables that get used later.
 */
export interface EmitterInitializationComponentFor1100 {
	creation_expression?: Molang;
	per_update_expression?: Molang;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterLifetimeEventsComponentFor1100 {
	/**
	 * Fires when the emitter is created.
	 */
	creation_event?: string[] | string;
	/**
	 * Fires when the emitter expires (does not wait for particles to expire too).
	 */
	expiration_event?: string[] | string;
	timeline?: Timeline;
	/**
	 * A series of distances, e.g. 0.0 or 1.0, that trigger the event these get fired when the emitter has moved by the specified input distance, e.g. one line might be: `0.4`: `event`
	 */
	travel_distance_events?: {
		[k: string]: unknown;
	};
	/**
	 * A series of events that occur at set intervals these get fired every time the emitter has moved the specified input distance from the last time it was fired.
	 */
	looping_travel_distance_events?: DistanceEvent[];
}
/**
 * A series of times, e.g. 0.0 or 1.0, that trigger the event, these get fired on every loop the emitter goes through, `time` is the time, e.g. one line might be: `0.4`: `event`
 */
export interface Timeline {
	/**
	 * A single point in time that executes commands/molang/events.
	 */
	[k: string]: string[] | string;
}
export interface DistanceEvent {
	/**
	 * UNDOCUMENTED.
	 */
	distance?: number;
	/**
	 * UNDOCUMENTED.
	 */
	effects?: string[] | string;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterRateManualComponent1100 {
	activation_expression?: MolangNumber;
	expiration_expression?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterLifetimeOnceComponentFor1100 {
	active_time?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterLifetimeLoopingComponentFor1100 {
	active_time?: MolangNumber;
	sleep_time?: MolangNumber;
}
/**
 * UNDOCUMENTED:.
 */
export interface EmitterLocalSpaceComponentFor1100 {
	/**
	 * UNDOCUMENTED: position.
	 */
	position?: boolean;
	/**
	 * UNDOCUMENTED: rotation.
	 */
	rotation?: boolean;
	/**
	 * UNDOCUMENTED: rotation.
	 */
	velocity?: boolean;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterRateInstantComponentFor1100 {
	num_particles?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterRateManualComponentFor1100 {
	max_particles?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterRateSteadyComponentFor1100 {
	max_particles?: MolangNumber;
	spawn_rate?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapeBoxComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: ("inwards" | "outwards") | [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	radius?: MolangNumber;
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED: half dimensions.
	 */
	half_dimensions?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED: surface only.
	 */
	surface_only?: boolean;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapeCustomComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapeDiscComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: ("inwards" | "outwards") | [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	radius?: MolangNumber;
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * Specifies the normal of the disc plane, the disc will be perpendicular to this direction.
	 */
	plane_normal?: ("x" | "y" | "z") | [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED: surface only.
	 */
	surface_only?: boolean;
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapeEntityAabbComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapePointComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
}
/**
 * UNDOCUMENTED.
 */
export interface EmitterShapeSphereComponentFor1100 {
	/**
	 * UNDOCUMENTED: direction.
	 */
	direction?: ("inwards" | "outwards") | [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	/**
	 * UNDOCUMENTED.
	 */
	offset?: [] | [MolangNumber] | [MolangNumber, MolangNumber] | [MolangNumber, MolangNumber, MolangNumber];
	radius?: MolangNumber;
	/**
	 * UNDOCUMENTED: surface only.
	 */
	surface_only?: boolean;
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleAppearanceBillboardComponentFor1100 {
	/**
	 * UNDOCUMENTED: size.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	size?: [MolangNumber, MolangNumber, ...MolangNumber[]];
	/**
	 * Used to orient the billboard.
	 */
	facing_camera_mode?:
		| "rotate_xyz"
		| "rotate_y"
		| "lookat_xyz"
		| "lookat_y"
		| "lookat_direction"
		| "direction_x"
		| "direction_y"
		| "direction_z"
		| "emitter_transform_xy"
		| "emitter_transform_xz"
		| "emitter_transform_yz";
	/**
	 * UNDOCUMENTED
	 */
	direction?: {
		/**
		 * Specified how to calculate the billboard direction of a particle.
		 */
		mode?: "custom" | "derive_from_velocity";
		/**
		 * The facing direction of emitted particles.
		 *
		 * @minItems 3
		 * @maxItems 3
		 */
		custom_direction?: [MolangNumber, MolangNumber, MolangNumber, ...MolangNumber[]];
		/**
		 * The direction is set if the speed of the particle is above the threshold.
		 */
		min_speed_threshold?: number;
	};
	uv?: Uv;
}
/**
 * UNDOCUMENTED: uv.
 */
export interface Uv {
	/**
	 * UNDOCUMENTED: texture width.
	 */
	texture_width?: number;
	/**
	 * UNDOCUMENTED: texture height.
	 */
	texture_height?: number;
	flipbook?: Flipbook;
	/**
	 * UNDOCUMENTED: uv.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	uv?: [MolangNumber, MolangNumber, ...MolangNumber[]];
	/**
	 * UNDOCUMENTED: uv size.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	uv_size?: [MolangNumber, MolangNumber, ...MolangNumber[]];
}
/**
 * UNDOCUMENTED: flipbook.
 */
export interface Flipbook {
	/**
	 * UNDOCUMENTED: base UV.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	base_UV?: [MolangNumber, MolangNumber, ...MolangNumber[]];
	/**
	 * UNDOCUMENTED: size UV.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	size_UV?: [MolangNumber, MolangNumber, ...MolangNumber[]];
	/**
	 * UNDOCUMENTED: step UV.
	 *
	 * @minItems 2
	 * @maxItems 2
	 */
	step_UV?: [MolangNumber, MolangNumber, ...MolangNumber[]];
	frames_per_second?: MolangNumber;
	max_frame: MolangNumber;
	/**
	 * UNDOCUMENTED: stretch to lifetime.
	 */
	stretch_to_lifetime?: boolean;
	/**
	 * UNDOCUMENTED: loop.
	 */
	loop?: boolean;
}
/**
 * Color fields are special, they can be either an RGB, or a `#RRGGBB` field (or RGBA or `AARRGGBB`).  If RGB(A), the channels are from 0 to 1.  If the string `#AARRGGBB`, then the values are hex from 00 to ff.
 */
export interface ParticleAppearanceTintingComponentFor1100 {
	/**
	 * UNDOCUMENTED.
	 */
	color?:
		| MolangNumber[]
		| string
		| {
				gradient?:
					| string[]
					| {
							/**
							 * Color.
							 */
							[k: string]: string;
					  }
					| [number | string, number | string, number | string, ...(number | string)[]][];
				interpolant?: MolangNumber;
		  };
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleAppearanceLightingComponentFor1100 {}
/**
 * UNDOCUMENTED.
 */
export interface ParticleInitializationComponentFor1100 {
	per_update_expression?: MolangNumber;
	per_render_expression?: MolangNumber;
}
/**
 * Starts the particle with a specified orientation and rotation rate.
 */
export interface ParticleInitialSpinComponentFor1100 {
	rotation?: MolangNumber;
	rotation_rate?: MolangNumber;
}
/**
 * UNDOCUMENTED:.
 */
export interface ParticleLifetimeExpressionComponentFor1100 {
	expiration_expression?: MolangNumber;
	max_lifetime?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleLifetimeEventsComponentFor1100 {
	/**
	 * Fires when the particle is created.
	 */
	creation_event?: string[] | string;
	/**
	 * UNDOCUMENTED, unclear structure :(.
	 */
	custom_events?: {
		[k: string]: unknown;
	};
	/**
	 * Fires when the particle expires (does not wait for particles to expire too).
	 */
	expiration_event?: string[] | string;
	/**
	 * UNDOCUMENTED: timeline.
	 */
	timeline?: {
		[k: string]: unknown;
	};
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleMotionCollisionComponentFor1100 {
	/**
	 * UNDOCUMENTED: collision drag.
	 */
	collision_drag?: number;
	/**
	 * UNDOCUMENTED: coefficient of restitution.
	 */
	coefficient_of_restitution?: number;
	/**
	 * UNDOCUMENTED: collision radius.
	 */
	collision_radius: number;
	enabled?: MolangNumber;
	/**
	 * UNDOCUMENTED: expire on contact.
	 */
	expire_on_contact?: boolean;
	/**
	 * UNDOCUMENTED: events.
	 */
	events?: Events[];
}
/**
 * UNDOCUMENTED: events.
 */
export interface Events {
	additionalProperties?: never;
	/**
	 * UNDOCUMENTED: event.
	 */
	event?: string;
	/**
	 * UNDOCUMENTED: Minimum speed.
	 */
	min_speed?: number;
}
/**
 * This component specifies the dynamic properties of the particle, from a simulation standpoint what forces act upon the particle? These dynamics alter the velocity of the particle, which is a combination of the direction of the particle and the speed. Particle direction will always be in the direction of the velocity of the particle.
 */
export interface ParticleMotionDynamicComponentFor1100 {
	/**
	 * The linear acceleration applied to the particle. Units are blocks/sec/sec
	 *
	 * @minItems 3
	 * @maxItems 3
	 */
	linear_acceleration?: [MolangNumber, MolangNumber, MolangNumber, ...MolangNumber[]];
	linear_drag_coefficient?: MolangNumber;
	rotation_acceleration?: MolangNumber;
	rotation_drag_coefficient?: MolangNumber;
}
/**
 * UNDOCUMENTED.
 */
export interface ParticleMotionParametricComponentFor1100 {
	/**
	 * UNDOCUMENTED: relative position.
	 *
	 * @minItems 3
	 * @maxItems 3
	 */
	relative_position?: [MolangNumber, MolangNumber, MolangNumber, ...MolangNumber[]];
	rotation?: MolangNumber;
	/**
	 * UNDOCUMENTED: relative position.
	 *
	 * @minItems 3
	 * @maxItems 3
	 */
	direction?: [MolangNumber, MolangNumber, MolangNumber, ...MolangNumber[]];
}
/**
 * UNDOCUMENTED: events.
 */
export interface Events1 {
	[k: string]: ParticleEvent;
}
/**
 * The particle event.
 */
export interface ParticleEvent {
	/**
	 * A sequence of elements to execute.
	 */
	sequence?: ParticleEvent[];
	/**
	 * A list of elements to execute one of.
	 */
	randomize?: ParticleEvent[];
	particle_effect?: ParticleEffect1;
	sound_effect?: SoundEffect;
	/**
	 * Molang expression to run on the event-firing emitter.
	 */
	expression?: string;
	/**
	 * Message to log, along with the firing effect's name and event position.
	 */
	log?: string;
	/**
	 * The weight of the element.
	 */
	weight?: number;
}
/**
 * Particle effect action.
 */
export interface ParticleEffect1 {
	/**
	 * Identifier of the effect.
	 */
	effect?: string;
	/**
	 * UNDOCUMENTED: type.
	 */
	type?: "emitter" | "emitter_bound" | "particle" | "particle_with_velocity";
	/**
	 * Molang expression to run on the new emitter.
	 */
	pre_effect_expression?: string;
}
/**
 * Sound effect action.
 */
export interface SoundEffect {
	/**
	 * Name of the level sound event.
	 */
	event_name?: string;
}
