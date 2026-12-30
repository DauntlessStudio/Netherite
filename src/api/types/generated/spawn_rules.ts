/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/spawn_rules/spawn_rules.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A minecraft entity identifier.
 */
export type EntityIdentifier = string;
/**
 * This component allows the players to specify which biomes the mob spawns in. Each biome in the game has one or more tags. These tags are used to determine what biomes mobs spawn in.
 */
export type BiomeFilter = Filters[] | Filters1;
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
export type Filters1 = GroupsSpec[] | FiltersSpec;
export type Difficulty = "easy" | "normal" | "hard" | "peaceful";
/**
 * This component allows players to determine the herd size of animals.
 */
export type ComponentsHeightFilter = Herd | Herd[];
/**
 * This component allows the players to specify the permutations of a mob that will spawn.
 */
export type PermuteType = ComponentsPermuteType | ComponentsPermuteType[];
/**
 * This component allows an entity to spawn on a particular block. It includes a string or array of strings for the block they may spawn on.
 */
export type SpawnsOnBlockFilter = string | string[];
/**
 * This component allows an entity to not spawn on a particular block. It includes a string or array of strings for the block they may not spawn on.
 */
export type SpawnsOnBlockPreventedFilter = string | string[];

/**
 * Data-Driven spawning allows you to adjust the spawn conditions of mobs.
 */
export interface SpawnRules {
	/**
	 * A version that tells minecraft what type of data format can be expected when reading this file.
	 */
	format_version: "1.8.0" | "1.10.0" | "1.12.0";
	"minecraft:spawn_rules": SpawnRules1;
}
/**
 * Data-Driven spawning allows you to adjust the spawn conditions of mobs.
 */
export interface SpawnRules1 {
	description?: Description;
	/**
	 * UNDOCUMENTED.
	 */
	conditions?: Condition[];
}
/**
 * The descripton of to which entity this spawn rule belongs.
 */
export interface Description {
	identifier: EntityIdentifier;
	/**
	 * Setting an entity to a pool it will spawn as long as that pool hasn't reached the spawn limit.
	 */
	population_control: "ambient" | "animal" | "water_animal" | "monster" | "cat" | "pillager";
}
/**
 * UNDOCUMENTED.
 */
export interface Condition {
	"minecraft:biome_filter"?: BiomeFilter;
	"minecraft:brightness_filter"?: BrightnessFilter;
	"minecraft:delay_filter"?: DelayFilter;
	"minecraft:density_limit"?: DensityLimit;
	"minecraft:difficulty_filter"?: DifficultyFilter;
	"minecraft:disallow_spawns_in_bubble"?: DisallowSpawnsInBubble;
	"minecraft:distance_filter"?: DistanceFilter;
	"minecraft:height_filter"?: HeightFilter;
	"minecraft:herd"?: ComponentsHeightFilter;
	"minecraft:mob_event_filter"?: MobEventFilter;
	"minecraft:permute_type"?: PermuteType;
	"minecraft:player_in_village_filter"?: PlayerInVillageFilter;
	"minecraft:spawn_event"?: SpawnEvent;
	"minecraft:spawns_above_block_filter"?: SpawnsUnderwater;
	"minecraft:spawns_lava"?: SpawnsOnLava;
	"minecraft:spawns_on_block_filter"?: SpawnsOnBlockFilter;
	"minecraft:spawns_on_block_prevented_filter"?: SpawnsOnBlockPreventedFilter;
	"minecraft:spawns_on_surface"?: SpawnsOnSurface;
	"minecraft:spawns_underground"?: SpawnsUnderground;
	"minecraft:spawns_underwater"?: ComponentsSpawnsUnderwater;
	"minecraft:weight"?: Weight;
	"minecraft:world_age_filter"?: WorldAgeFilter;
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
 * This component allows players to set the light level range that causes the mob to spawn.
 */
export interface BrightnessFilter {
	/**
	 * This is the minimum light level value that allows the mob to spawn.
	 */
	min?: number;
	/**
	 * This is the maximum light level value that allows the mob to spawn.
	 */
	max?: number;
	/**
	 * This determines if weather can affect the light level conditions that cause the mob to spawn (e.g. Allowing hostile mobs to spawn during the day when it rains.)
	 */
	adjust_for_weather?: boolean;
}
/**
 * This component allows players to set mobs spawn with certain time delays before they will spawn.
 */
export interface DelayFilter {
	/**
	 * This is the minimum delay that a mob spawns.
	 */
	min?: number;
	/**
	 * This is the maximum delay that a mob spawns.
	 */
	max?: number;
	identifier: EntityIdentifier;
	/**
	 * The percent chance that this entity will spawn.
	 */
	spawn_chance?: number;
}
/**
 * This component allows the players to specify the amount of mobs to spawn in certain locations.
 */
export interface DensityLimit {
	/**
	 * This is the maximum number of mobs of this type spawnable on the surface.
	 */
	surface?: number;
	/**
	 * This is the maximum number of mobs of this type spawnable underground.
	 */
	underground?: number;
}
/**
 * This component allows players to set mobs spawn at certain difficulty levels. The min is for Peaceful difficulty and the max is for Hard difficulty.
 */
export interface DifficultyFilter {
	min?: Difficulty;
	max?: Difficulty;
}
/**
 * Allows creators to keep entities from spawning in bubbles.
 */
export interface DisallowSpawnsInBubble {}
/**
 * This component allows players to set mobs spawn with certain distance levels.
 */
export interface DistanceFilter {
	/**
	 * This is the minimum distance level that a mob spawns.
	 */
	min?: number;
	/**
	 * This is the maximum distance level that a mob spawns.
	 */
	max?: number;
}
/**
 * This component allows players to set mobs spawn within certain heights of their map.
 */
export interface HeightFilter {
	/**
	 * This is the minimum height level that a mob spawns.
	 */
	min?: number;
	/**
	 * This is the maximum height level that a mob spawns.
	 */
	max?: number;
}
/**
 * Herd.
 */
export interface Herd {
	/**
	 * Runs an event on the first entities in a group.
	 */
	initial_event?: string;
	/**
	 * The number of entities that "initial_event" should trigger on.
	 */
	initial_event_count?: number;
	/**
	 * This is the minimum number of mobs that spawn in a herd.
	 */
	min_size?: number;
	/**
	 * This is the maximum number of mobs that spawn in a herd.
	 */
	max_size?: number;
	/**
	 * This is an event that can be triggered from spawning.
	 */
	event?: string;
	/**
	 * This is the number of mobs spawned before the specified event is triggered.
	 */
	event_skip_count?: number;
}
/**
 * This component allows players to spawn mobs on a particular event.
 */
export interface MobEventFilter {
	/**
	 * The event String in this JSON Object is used to filter the spawn rules of the mob type. Can be type minecraft:pillager_patrols_event, minecraft:wandering_trader_event, or minecraft:ender_dragon_event..
	 */
	event?: "minecraft:pillager_patrols_event" | "minecraft:wandering_trader_event" | "minecraft:ender_dragon_event";
}
/**
 * UNDOCUMENTED.
 */
export interface ComponentsPermuteType {
	/**
	 * The percentage of 100 of a type of mob that should spawn. If there are multiple weights, they must add up to 100.
	 */
	weight?: number;
	/**
	 * The type of mob to spawn.
	 */
	entity_type?: string;
	/**
	 * Causes mobs to spawn with a guaranteed_count before mobs that do not have this spawn condition.
	 */
	guaranteed_count?: number;
}
/**
 * This component lets players be filtered by whether they are in a village or not, using distance and the village border definitions.
 */
export interface PlayerInVillageFilter {
	/**
	 * This is the maximum mob_event level that an entity spawns.
	 */
	distance?: number;
	/**
	 * This is the minimum mob_event level that an entity spawns.
	 */
	village_border_tolerance?: number;
}
/**
 * Event related to the spawning of an entity.
 */
export interface SpawnEvent {
	/**
	 * UNDOCUMENTED.
	 */
	event?: string;
}
/**
 * UNDOCUMENTED.
 */
export interface SpawnsUnderwater {
	/**
	 * UNDOCUMENTED.
	 */
	blocks?: string | string[];
	/**
	 * UNDOCUMENTED.
	 */
	distance?: number;
}
/**
 * This component determines if an entity spawns lava.
 */
export interface SpawnsOnLava {}
/**
 * This component allows the mob to spawn on the ground. Adding the component causes it to be true, removing it causes the mob to stop spawning on the surface.
 */
export interface SpawnsOnSurface {}
/**
 * This component allows an entity to spawn underground.
 */
export interface SpawnsUnderground {}
/**
 * This component allows the mob to spawn underwater. Adding the component causes it to be true, removing it causes the mob to stop spawning underwater.
 */
export interface ComponentsSpawnsUnderwater {}
/**
 * This component allows players to set a priority for how often that mob should spawn. Mobs with lower weight values will have a lower chance to spawn than mobs with higher weight values.
 */
export interface Weight {
	/**
	 * This is the priority of the mob spawning out of 100.
	 */
	default?: number;
	/**
	 * UNDOCUMENTED.
	 */
	rarity?: number;
}
/**
 * This component allows players to set mobs spawn after a certain amount of time has passed within a world.
 */
export interface WorldAgeFilter {
	/**
	 * This is the minimum world_age_filter level that a mob spawns measured in seconds.
	 */
	min?: number;
}
