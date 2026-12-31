/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/feature_rules/feature_rules.json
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
 * A minecraft feature identifier.
 */
export type FeatureIdentifier = string;
export type Filters = GroupsSpec[] | FiltersSpec;
export type GroupsSpec = GroupsSpec[] | FiltersSpec;
export type FiltersSpec =
	| {
			all_of?: GroupsSpec;
			any_of?: GroupsSpec;
			none_of?: GroupsSpec;
	  }
	| ({
			[k: string]: unknown;
	  } & (
			| ActorHealth
			| AllSlotsEmpty
			| AnySlotsEmpty
			| BoolProperty
			| ClockTime
			| DistanceToNearestPlayer
			| EnumProperty
			| FloatProperty
			| HasAbility
			| HasBiomeTag
			| HasComponent
			| HasContainerOpen
			| HasDamage
			| HasEquipment
			| HasEquipmentTag
			| FiltersHasEquipmentTag
			| HasDamagedEquipment
			| HasMobEffect
			| FiltersHasEquipment
			| HasProperty
			| HasRangedWeapon
			| HasSameEquipmentInSlotAs
			| HasSilkTouch
			| HasTag
			| HasTarget
			| HasTradeSupply
			| HomeDistance
			| HourlyClockTime
			| InBlock
			| InCaravan
			| InClouds
			| InContactWithWater
			| InLava
			| InNether
			| InOverworld
			| InWaterOrRain
			| InWater
			| InactivityTimer
			| IntProperty
			| IsAltitude
			| IsAvoidingMobs
			| IsBiome
			| IsBlock
			| IsBoundToCreakingHeart
			| IsBrightness
			| IsClimbing
			| IsColor
			| IsControllingPassengerFamily
			| IsDaytime
			| IsDifficulty
			| IsFamily
			| IsGameRule
			| IsHumid
			| IsImmobile
			| IsInVillage
			| IsLeashedTo
			| IsLeashed
			| IsMarkVariant
			| FiltersInNether
			| IsMoving
			| IsOwner
			| IsPersistent
			| IsRidingSelf
			| IsRiding
			| IsSkinId
			| IsSleeping
			| IsSneakHeld
			| IsSneaking
			| IsSnowCovered
			| IsSprinting
			| IsTamed
			| IsSitting
			| IsTarget
			| FiltersIsTarget
			| IsTemperatureValue
			| IsUnderground
			| IsUnderwater
			| IsVariant
			| IsVehicleFamily
			| IsVisible
			| IsWaterlogged
			| LightLevel
			| MoonIntensity
			| MoonPhase
			| OnGround
			| OnLadder
			| RandomChance
			| RedstoneStrengthAtPosition
			| RiderCount
			| SurfaceMob
			| TakingFireDamage
			| TargetDistance
			| OwnerDistance
			| Trusts
			| WeatherAtPosition
			| Weather
			| YRotation
	  ));
/**
 * The comparison to apply with `value`.
 */
export type Operator = "!=" | "<" | "<=" | "<>" | "=" | "==" | ">" | ">=" | "equals" | "not";
/**
 * The subject of this filter test.
 */
export type Subject = "block" | "other" | "parent" | "player" | "self" | "target" | "damager";
/**
 * The equipment location to test.
 */
export type EquipmentLocation = "any" | "armor" | "feet" | "main_hand" | "hand" | "head" | "inventory" | "leg" | "torso";
/**
 * A minecraft item identifier.
 */
export type ItemIdentifier = string;
/**
 * A mob effect
 */
export type Effect =
	| "absorption"
	| "bad_omen"
	| "blindness"
	| "conduit_power"
	| "darkness"
	| "fatal_poison"
	| "fire_resistance"
	| "haste"
	| "health_boost"
	| "hunger"
	| "infested"
	| "instant_damage"
	| "instant_health"
	| "invisibility"
	| "jump_boost"
	| "levitation"
	| "mining_fatigue"
	| "nausea"
	| "night_vision"
	| "oozing"
	| "poison"
	| "raid_omen"
	| "regeneration"
	| "resistance"
	| "saturation"
	| "slow_falling"
	| "slowness"
	| "speed"
	| "strength"
	| "trial_omen"
	| "village_hero"
	| "water_breathing"
	| "weakness"
	| "weaving"
	| "wind_charged"
	| "wither";
/**
 * The minecraft molang definition that results in a float.
 */
export type MolangNumber = string | number;
export type ScatterChance =
	| MolangNumber
	| {
			/**
			 * UNDOCUMENTED.
			 */
			numerator?: number;
			/**
			 * UNDOCUMENTED.
			 */
			denominator?: number;
	  };
/**
 * The order in which coordinates will be evaluated. Should be used when a coordinate depends on another. If omitted, defaults to `xzy`.
 */
export type CoordinateEvalOrder = "xyz" | "xzy" | "yxz" | "yzx" | "zxy" | "zyx";
/**
 * A per-coordinate offset from the input position. May be a single value, a Molang expression that resolves to a number, or a random distribution.
 */
export type Coordinate =
	| MolangNumber
	| {
			/**
			 * Type of distribution - uniform random, gaussian (centered in the range), triangle (centered in the range), or grid (either fixed-step or jittered).
			 */
			distribution: "uniform" | "gaussian" | "inverse_gaussian" | "triangle" | "fixed_grid" | "jittered_grid";
			/**
			 * The lower and upper bound as an offset from the input position.
			 *
			 * @minItems 2
			 * @maxItems 2
			 */
			extent: [MolangNumber, MolangNumber];
			/**
			 * When the distribution type is grid, defines the distance between steps along this axis.
			 */
			step_size?: number;
			/**
			 * When the distribution type is grid, defines the offset along this axis.
			 */
			grid_offset?: number;
	  };

/**
 * Each feature rule controls exactly one feature and serves as the root of a chain of feature data.
 */
export interface ServerFeatureRule {
	format_version: FormatVersion;
	"minecraft:feature_rules": FeatureRules;
}
export interface FeatureRules {
	description: Description;
	conditions: Conditions;
	distribution?: Distribution;
}
/**
 * The description of this feature rule.
 */
export interface Description {
	identifier: FeatureIdentifier;
	/**
	 * Named reference to the feature controlled by this rule.
	 */
	places_feature: string;
}
/**
 * Parameters to control where and when the feature will be placed.
 */
export interface Conditions {
	/**
	 * When the feature should be placed relative to others. Earlier passes in the list are guaranteed to occur before later passes. Order is not guaranteed within each pass.
	 */
	placement_pass:
		| "pregeneration_pass"
		| "first_pass"
		| "before_underground_pass"
		| "underground_pass"
		| "after_underground_pass"
		| "before_surface_pass"
		| "surface_pass"
		| "after_surface_pass"
		| "before_sky_pass"
		| "sky_pass"
		| "after_sky_pass"
		| "final_pass";
	"minecraft:biome_filter"?: Filters;
}
/**
 * Tests the health of the subject.
 */
export interface ActorHealth {
	/**
	 * Tests the health of the subject.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A integer value.
	 */
	value: number;
}
/**
 * Returns true when the designated equipment location for the subject entity is completely empty.
 */
export interface AllSlotsEmpty {
	/**
	 * Returns true when the designated equipment location for the subject entity is completely empty.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	value: EquipmentLocation;
}
/**
 * Returns true when the designated equipment location for the subject entity has any empty slot.
 */
export interface AnySlotsEmpty {
	/**
	 * Returns true when the designated equipment location for the subject entity has any empty slot.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	value: EquipmentLocation;
}
/**
 * Returns true when the bool actor property matches the value provided.
 */
export interface BoolProperty {
	/**
	 * Returns true when the bool actor property matches the value provided.
	 */
	test?: string;
	/**
	 * (Required) The property name to look for
	 */
	domain: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * true or false.
	 */
	value?: boolean;
}
/**
 * Compares the current time with a float value in the range (0.0, 1.0).
 * 0.0= Noon
 * 0.25= Sunset
 * 0.5= Midnight
 * 0.75= Sunrise
 */
export interface ClockTime {
	/**
	 * Compares the current time with a float value in the range (0.0, 1.0).
	 * 0.0= Noon
	 * 0.25= Sunset
	 * 0.5= Midnight
	 * 0.75= Sunrise
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Compares the distance to the nearest Player with a float value.
 */
export interface DistanceToNearestPlayer {
	/**
	 * Compares the distance to the nearest Player with a float value.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Returns true when the enum actor property matches the value provided.
 */
export interface EnumProperty {
	/**
	 * Returns true when the enum actor property matches the value provided.
	 */
	test?: string;
	/**
	 * (Required) The property name to look for
	 */
	domain: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A string value.
	 */
	value: string;
}
/**
 * Returns true when the float actor property matches the value provided.
 */
export interface FloatProperty {
	/**
	 * Returns true when the float actor property matches the value provided.
	 */
	test?: string;
	/**
	 * (Required) The property name to look for
	 */
	domain: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Returns true when the subject entity has the named ability.
 */
export interface HasAbility {
	/**
	 * Returns true when the subject entity has the named ability.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) The Ability type to test.
	 */
	value:
		| "flySpeed"
		| "flying"
		| "instabuild"
		| "invulnerable"
		| "lightning"
		| "mayfly"
		| "mute"
		| "noclip"
		| "walkSpeed"
		| "worldbuilder"
		| "verticalFlySpeed";
}
/**
 * Tests whether the biome the subject is in has the specified tag.
 */
export interface HasBiomeTag {
	/**
	 * Tests whether the biome the subject is in has the specified tag.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The tag to look for.
	 */
	value: string;
}
/**
 * Returns true when the subject entity contains the named component.
 */
export interface HasComponent {
	/**
	 * Returns true when the subject entity contains the named component.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) The component name to look for.
	 */
	value: string;
}
/**
 * Returns true when the subject Player entity has opened a container.
 */
export interface HasContainerOpen {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Optional) true or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity receives the named damage type. has_damage can also use subject and operator parameters but they are optional.
 */
export interface HasDamage {
	/**
	 * Returns true when the subject entity receives the named damage type.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Damage type to test.
	 */
	value:
		| "anvil"
		| "attack"
		| "block_explosion"
		| "contact"
		| "drowning"
		| "entity_explosion"
		| "fall"
		| "falling_block"
		| "fatal"
		| "fire"
		| "fire_tick"
		| "fly_into_wall"
		| "lava"
		| "magic"
		| "none"
		| "override"
		| "piston"
		| "projectile"
		| "self_destruct"
		| "sonic_boom"
		| "stalactite"
		| "stalagmite"
		| "starve"
		| "suffocation"
		| "thorns"
		| "void"
		| "wither";
}
/**
 * Tests for the presence of a named item in the designated slot of the subject entity.
 */
export interface HasEquipment {
	/**
	 * Tests for the presence of a named item in the designated slot of the subject entity.
	 */
	test?: "has_equipment";
	domain?: EquipmentLocation;
	operator?: Operator;
	subject?: Subject;
	value: ItemIdentifier;
}
/**
 * Returns true when the subject entity is holding a item with the specified component.
 */
export interface HasEquipmentTag {
	/**
	 * Returns true when the subject entity is holding a item with the specified component.
	 */
	test?: "has_item_with_component";
	operator?: Operator;
	subject?: Subject;
	/**
	 * The component name to look for.
	 */
	value: string;
}
/**
 * Tests for the presence of an item with the named tag in the designated slot of the subject entity.
 */
export interface FiltersHasEquipmentTag {
	/**
	 * Tests for the presence of an item with the named tag in the designated slot of the subject entity.
	 */
	test?: "has_equipment_tag";
	domain?: EquipmentLocation;
	operator?: Operator;
	subject?: Subject;
	value: ItemIdentifier;
}
/**
 * Tests for the presence of a damaged named item in the designated slot of the subject entity.
 */
export interface HasDamagedEquipment {
	/**
	 * Tests for the presence of a damaged named item in the designated slot of the subject entity.
	 */
	test?: "has_damaged_equipment";
	domain?: EquipmentLocation;
	operator?: Operator;
	subject?: Subject;
	value: ItemIdentifier;
}
/**
 * Tests whether the Subject has the specified mob effect.
 */
export interface HasMobEffect {
	/**
	 * Tests whether the Subject has the specified mob effect.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	value: Effect;
}
/**
 * Tests for the presence of a named item in the designated slot of the subject entity.
 */
export interface FiltersHasEquipment {
	/**
	 * Tests for the presence of a named item in the designated slot of the subject entity.
	 */
	test?: "has_nametag";
	operator?: Operator;
	subject?: Subject;
	/**
	 * The namtag to look for
	 */
	value: boolean;
}
/**
 * Tests for the presence of a property of the subject entity.
 */
export interface HasProperty {
	/**
	 * Tests for the presence of a property of the subject entity.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) The property name to look for.
	 */
	value: string;
}
/**
 * Returns true when the subject entity is holding a ranged weapon like a bow or crossbow.
 */
export interface HasRangedWeapon {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns whether the subject entity has the same item equipped in the specified slot as calling entity.
 */
export interface HasSameEquipmentInSlotAs {
	/**
	 * Returns whether the subject entity has the same item equipped in the specified slot as calling entity.
	 */
	test?: "has_same_equipment_in_slot_as";
	domain?: EquipmentLocation;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Optional) true or false.
	 */
	value: boolean;
}
/**
 * Tests if the subject is holding an item with silk touch.
 */
export interface HasSilkTouch {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity has the tag provided.
 */
export interface HasTag {
	/**
	 * Returns true if the subject entity has the tag provided.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The tag as a string.
	 */
	value: string;
}
/**
 * Returns true if the subject entity has a valid target.
 */
export interface HasTarget {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the target has any trade supply left. Will return false if the target cannot be traded with.
 */
export interface HasTradeSupply {
	/**
	 * Tests whether the target has any trade supply left. Will return false if the target cannot be traded with.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests the distance between the subject and its home. Returns false if the subject has no home or if their home is in a different dimension.
 */
export interface HomeDistance {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Compares the current 24 hour time with an int value in the range[0, 24000].
 */
export interface HourlyClockTime {
	/**
	 * Compares the current 24 hour time with an int value in the range[0, 24000].
	 */
	test?: "hourly_clock_time";
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) An integer value set between 0 and 24000.
	 */
	value: number;
}
/**
 * Returns true when the subject entity is inside a specified Block type.
 */
export interface InBlock {
	/**
	 * Returns true when the subject entity is inside a specified Block type.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Optional) A string value.
	 */
	value?: string;
}
/**
 * Returns true if the subject entity is in a caravan.
 */
export interface InCaravan {
	/**
	 * Returns true if the subject entity is in a caravan.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in the clouds.
 */
export interface InClouds {
	/**
	 * Returns true when the subject entity is in the clouds.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity in contact with any water: water, rain, splash water bottle.
 */
export interface InContactWithWater {
	/**
	 * Returns true when the subject entity in contact with any water: water, rain, splash water bottle.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Optional) true or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in lava.
 */
export interface InLava {
	/**
	 * Returns true when the subject entity is in lava.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in Nether.
 */
export interface InNether {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in Overworld.
 */
export interface InOverworld {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in water or rain.
 */
export interface InWaterOrRain {
	/**
	 * Returns true when the subject entity is in water or rain.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is in water.
 */
export interface InWater {
	/**
	 * Returns true when the subject entity is in water.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests if the specified duration in seconds of inactivity for despawning has been reached.
 */
export interface InactivityTimer {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: number;
}
/**
 * Returns true when the integer actor property matches the value provided.
 */
export interface IntProperty {
	/**
	 * Returns true when the integer actor property matches the value provided.
	 */
	test?: string;
	/**
	 * (Required) The property name to look for
	 */
	domain: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A integer value.
	 */
	value: number;
}
/**
 * Tests the current altitude against a provided value. 0= bedrock elevation.
 */
export interface IsAltitude {
	/**
	 * Tests the current altitude against a provided value. 0= bedrock elevation.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The altitude value to compare with.
	 */
	value: number;
}
/**
 * Returns true if the subject entity is fleeing from other mobs.
 */
export interface IsAvoidingMobs {
	/**
	 * Returns true if the subject entity is fleeing from other mobs.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the Subject is currently in the named biome.
 */
export interface IsBiome {
	/**
	 * Tests whether the Subject is currently in the named biome.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The biome type to test.
	 */
	value: string;
}
/**
 * Returns true when the block has the given name.
 */
export interface IsBlock {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Tests that the Creaking Heart that spawned the subject Creaking still exists.
 */
export interface IsBoundToCreakingHeart {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests the current brightness against a provided value in the range (0.0f, 1.0f).
 */
export interface IsBrightness {
	/**
	 * Tests the current brightness against a provided value in the range (0.0f, 1.0f).
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The brightness value to compare with.
	 */
	value: number;
}
/**
 * Returns true if the subject entity is climbing.
 */
export interface IsClimbing {
	/**
	 * Returns true if the subject entity is climbing.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the named color.
 */
export interface IsColor {
	/**
	 * Returns true if the subject entity is the named color.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Palette Color to test.
	 */
	value:
		| "black"
		| "blue"
		| "brown"
		| "cyan"
		| "gray"
		| "green"
		| "light_blue"
		| "light_green"
		| "magenta"
		| "orange"
		| "pink"
		| "purple"
		| "red"
		| "silver"
		| "white"
		| "yellow";
}
/**
 * Returns true when the subject entity's controlling passenger is a member of the named family.
 */
export interface IsControllingPassengerFamily {
	/**
	 * Returns true when the subject entity's controlling passenger is a member of the named family.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Returns true during the daylight hours.
 */
export interface IsDaytime {
	/**
	 * Returns true during the daylight hours.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests the current difficulty level of the game.
 */
export interface IsDifficulty {
	/**
	 * Tests the current difficulty level of the game.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The game's difficulty level to test.
	 */
	value: "easy" | "hard" | "normal" | "peaceful";
}
/**
 * Returns true when the subject entity is a member of the named family.
 */
export interface IsFamily {
	/**
	 * Returns true when the subject entity is a member of the named family.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Tests whether a named game rule is active.
 */
export interface IsGameRule {
	/**
	 * The Game Rule to test.
	 */
	domain: {
		[k: string]: unknown;
	};
	operator?: Operator;
	subject?: Subject;
	/**
	 * Tests whether a named game rule is active.
	 */
	value: boolean;
}
/**
 * Tests whether the Subject is in an area with humidity.
 */
export interface IsHumid {
	/**
	 * Tests whether the Subject is in an area with humidity.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is immobile. An entity is immobile if it lacks AI goals, has just changed dimensions or if it is a mob and has no health.
 */
export interface IsImmobile {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the Subject is inside the bounds of a village.
 */
export interface IsInVillage {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity leashed to the calling entity.
 */
export interface IsLeashedTo {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is leashed.
 */
export interface IsLeashed {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the mark variant number provided.
 */
export interface IsMarkVariant {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The altitude value to compare with.
	 */
	value?: number;
}
/**
 * Tests if the subject is not at full health.
 */
export interface FiltersInNether {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is moving.
 */
export interface IsMoving {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the owner of the calling entity.
 */
export interface IsOwner {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests if the subject's persistence matches the bool value passed in.
 */
export interface IsPersistent {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is riding the calling entity.
 */
export interface IsRidingSelf {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is riding on another entity.
 */
export interface IsRiding {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the skin id number provided.
 */
export interface IsSkinId {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The altitude value to compare with.
	 */
	value?: number;
}
/**
 * Tests whether the Subject is sleeping.
 */
export interface IsSleeping {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity has the sneak input held.
 */
export interface IsSneakHeld {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is sneaking.
 */
export interface IsSneaking {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the Subject is in an area with snow cover.
 */
export interface IsSnowCovered {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests if the subject is sprinting.
 */
export interface IsSprinting {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the Subject is tamed.
 */
export interface IsTamed {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is sitting
 */
export interface IsSitting {
	/**
	 * Returns true if the subject entity is sitting.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the target of the calling entity.
 */
export interface IsTarget {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests whether the current temperature is a given type.
 */
export interface FiltersIsTarget {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Biome temperature catagory to test.
	 */
	value: "cold" | "mild" | "ocean" | "warm";
}
/**
 * Tests the current temperature against a provided value in the range (0.0, 1.0) where 0.0f is the coldest temp and 1.0f is the hottest.
 */
export interface IsTemperatureValue {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Biome temperature value to compare with.
	 */
	value: number;
}
/**
 * Returns true when the subject entity is underground. An entity is considered underground if there are non-solid blocks above it.
 */
export interface IsUnderground {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is under water. An entity is considered underwater if it is completely submerged in water blocks.
 */
export interface IsUnderwater {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the subject entity is the variant number provided.
 */
export interface IsVariant {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The altitude value to compare with.
	 */
	value: number;
}
/**
 * Returns true when the subject entity's vehicle is a member of the named family.
 */
export interface IsVehicleFamily {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Returns true if the subject entity is visible.
 */
export interface IsVisible {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests if the subject block is submerged in water.
 */
export interface IsWaterlogged {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * true or false.
	 */
	value: boolean;
}
/**
 * Tests is the mob is outside of the specified light level range (0, 16).
 */
export interface LightLevel {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * An integer value.
	 */
	value: number;
}
/**
 * Compares the current moon intensity with a float value in the range (0.0, 1.0)
 */
export interface MoonIntensity {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * A floating point value.
	 */
	value: number;
}
/**
 * Compares the current moon phase with an integer value in the range (0, 7).
 */
export interface MoonPhase {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * An integer value.
	 */
	value: number;
}
/**
 * Returns true when the subject entity is on ground.
 */
export interface OnGround {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true when the subject entity is on a ladder.
 */
export interface OnLadder {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Returns true if the random chance rolls 0 out of a specified Maximum range.
 */
export interface RandomChance {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * An integer value.
	 */
	value: number;
}
/**
 * Tests the redstone strength at the subject's position.
 */
export interface RedstoneStrengthAtPosition {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * An integer value.
	 */
	value: number;
}
/**
 * Returns the number of riders on this entity.
 */
export interface RiderCount {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * An integer value.
	 */
	value: number;
}
/**
 * Tests if the subject is a surface mob.
 */
export interface SurfaceMob {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests if the subject is taking fire damage. Requires the damage_sensor component
 */
export interface TakingFireDamage {
	/**
	 * Tests if the subject is taking fire damage. Requires the damage_sensor component
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests the distance between the calling entity and its target.
 */
export interface TargetDistance {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Tests the distance between the subject and its owner. Returns false if there is no owner.
 */
export interface OwnerDistance {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Returns true if the subject is trusted by entity.
 */
export interface Trusts {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * True or false.
	 */
	value?: boolean;
}
/**
 * Tests the current weather, at the actor's position, against a provided weather value.
 */
export interface WeatherAtPosition {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Tests for the current weather state the entity is experiencing.
 */
export interface Weather {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * The Family name to look for.
	 */
	value: string;
}
/**
 * Returns the Y rotation of this entity.
 */
export interface YRotation {
	/**
	 * The test property.
	 */
	test?: string;
	operator?: Operator;
	subject?: Subject;
	/**
	 * (Required) A floating point value.
	 */
	value: number;
}
/**
 * Parameters controlling the scatter of a feature: how many positions are generated, how likely the scatter is to run, and where each position lands relative to the input position.
 */
export interface Distribution {
	iterations: MolangNumber;
	scatter_chance?: ScatterChance;
	coordinate_eval_order?: CoordinateEvalOrder;
	x?: Coordinate;
	y?: Coordinate;
	z?: Coordinate;
}
