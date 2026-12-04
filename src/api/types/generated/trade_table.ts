/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/trading/trading.json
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
 * A minecraft loot table condition.
 */
export type LootTablesFunctions =
	| CarryOverBlockEntityData
	| EnchantRandomGear
	| EnchantBookForTrading
	| EnchantRandomly
	| EnchantWithLevels
	| ExplorationMap
	| FillContainer
	| FurnaceSmelt
	| LootingEnchant
	| RandomAuxValue
	| RandomBlockState
	| SetActorId
	| SetArmorTrim
	| SetBannerDetails
	| SetBookContents
	| SetCount
	| SetDamage
	| SetData
	| SetDataFromColorIndex
	| SetOminousBottleAmplifier
	| SetStewEffect
	| TraderMaterialType
	| FunctionsTraderMaterialType
	| SetLore
	| SetName
	| FunctionsSetLore
	| SpecificEnchants;
/**
 * A minecraft loot table condition.
 */
export type Condition =
	| HasMarkVariant
	| HasVariant
	| HasProperty
	| BoolProperty
	| IntProperty
	| FloatProperty
	| EnumProperty
	| MatchTool
	| ConditionsHasMarkVariant
	| KilledByPlayer
	| KilledByPlayerOrPets
	| KilledByEntity
	| DamagedByEntity
	| EntityKilled
	| RandomChance
	| RandomChanceWithLooting
	| RandomDifficultyChance
	| RandomRegionalDifficultyChance
	| PassengerOfEntity
	| IsBaby;
/**
 * A minecraft item identifier.
 */
export type ItemIdentifier = string;
/**
 * An integer value or inclusive range.
 */
export type IntOrRange =
	| number
	| {
			/**
			 * Minimum value.
			 */
			min: number;
			/**
			 * Maximum value.
			 */
			max: number;
	  };
export type IDEnchantment =
	| "aqua_affinity"
	| "bane_of_arthropods"
	| "blast_protection"
	| "channeling"
	| "binding"
	| "curse_of_vanishing"
	| "depth_strider"
	| "efficiency"
	| "feather_falling"
	| "fire_aspect"
	| "fire_protection"
	| "flame"
	| "fortune"
	| "frost_walker"
	| "impaling"
	| "infinity"
	| "knockback"
	| "looting"
	| "loyalty"
	| "luck_of_the_sea"
	| "lure"
	| "mending"
	| "multishot"
	| "piercing"
	| "projectile_protection"
	| "protection"
	| "power"
	| "punch"
	| "quick_charge"
	| "respiration"
	| "riptide"
	| "sharpness"
	| "silk_touch"
	| "smite"
	| "soul_speed"
	| "thorns"
	| "unbreaking";
export type Functions = LootTablesFunctions[];
export type Item =
	| string
	| {
			item?: string;
			price_multiplier?: number;
			functions?: Functions;
			/**
			 * UNDOCUMENTED.
			 */
			biomes?: string[];
			quantity?:
				| number
				| {
						min: number;
						max: number;
				  };
	  };
export type Trades = Trade[];

/**
 * UNDOCUMENTED.
 */
export interface TradeTable {
	format_version?: FormatVersion;
	/**
	 * A collection of tiers.
	 */
	tiers?: Tier[];
}
export interface Tier {
	trades?: Trades;
	total_exp_required: number;
	/**
	 * A collection of groups.
	 */
	groups: Group[];
}
export interface Trade {
	gives: (
		| string
		| {
				item?: string;
				quantity?:
					| number
					| {
							min: number;
							max: number;
					  };
				functions?: Functions;
				/**
				 * UNDOCUMENTED.
				 */
				choice?: Item[];
		  }
	)[];
	wants: (
		| string
		| {
				item?: string;
				quantity?:
					| number
					| {
							min: number;
							max: number;
					  };
				/**
				 * UNDOCUMENTED.
				 */
				price_multiplier?: number;
				functions?: Functions;
				/**
				 * UNDOCUMENTED.
				 */
				choice?: Item[];
		  }
	)[];
	trader_exp?: number;
	max_uses?: number;
	weight?: number;
	reward_exp?: boolean;
}
/**
 * The function carry_over_block_entity_data.
 */
export interface CarryOverBlockEntityData {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "carry_over_block_entity_data";
	/**
	 * When looting a block with a block-entity and dynamic-properties, it will try to carry its dynamic-properties over to the created item-stack
	 */
	dynamic_properties?: boolean;
}
/**
 * The function enchant_random_gear.
 */
export interface EnchantRandomGear {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "enchant_random_gear";
	/**
	 * Takes a chance modifier to manipulate the algorithm. Note that a chance modifier of 1.0 doesn't mean a 100% chance that gear will become enchanted.
	 */
	chance?: number;
}
/**
 * The function enchant_book_for_trading.
 */
export interface EnchantBookForTrading {
	/**
	 * UNDOCUMENTED.
	 */
	function: "enchant_book_for_trading";
	/**
	 * UNDOCUMENTED.
	 */
	base_cost: number;
	/**
	 * UNDOCUMENTED.
	 */
	base_random_cost: number;
	/**
	 * UNDOCUMENTED.
	 */
	per_level_random_cost: number;
	/**
	 * UNDOCUMENTED.
	 */
	per_level_cost: number;
}
/**
 * The function enchant_randomly.
 */
export interface EnchantRandomly {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "enchant_randomly";
	/**
	 * Supports the optional treasure boolean (true/false) to allow treasure enchantments to be toggled on and off.
	 */
	treasure?: boolean;
}
/**
 * The function enchant_with_levels.
 */
export interface EnchantWithLevels {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "enchant_with_levels";
	/**
	 * UNDOCUMENTED.
	 */
	levels?:
		| number
		| {
				min: number;
				max: number;
		  };
	/**
	 * UNDOCUMENTED.
	 */
	treasure?: boolean;
}
/**
 * Transforms a normal map into a treasure map that marks the location of hidden treasure.
 */
export interface ExplorationMap {
	/**
	 * Transforms a normal map into a treasure map that marks the location of hidden treasure.
	 */
	function?: "exploration_map";
	/**
	 * The destination value defines what type of treasure map they receive. (Note: The following do not work, even though the docs say they do: endcity, fortress, mineshaft, ruins, stronghold, temple, village, shipwreck, and pillageroutpost.)
	 */
	destination?:
		| "endcity"
		| "fortress"
		| "mineshaft"
		| "monument"
		| "ruins"
		| "stronghold"
		| "temple"
		| "village_desert"
		| "village_plains"
		| "village_savanna"
		| "village_snowy"
		| "village_taiga"
		| "village"
		| "mansion"
		| "shipwreck"
		| "buriedtreasure"
		| "pillageroutpost"
		| "jungle_temple"
		| "swamp_hut"
		| "trial_chambers";
}
/**
 * The function fill_container.
 */
export interface FillContainer {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "fill_container";
	/**
	 * UNDOCUMENTED.
	 */
	loot_table?: string;
}
/**
 * If the item to return has a smelted crafting recipe and the loot table is triggered by an entity killed with fire. the result will be the smelted version of the item
 */
export interface FurnaceSmelt {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "furnace_smelt";
	/**
	 * UNDOCUMENTED.
	 */
	conditions?: Condition[];
}
/**
 * Returns true if the biome present at the location of the entity that is dropping loot matches the value.
 */
export interface HasMarkVariant {
	/**
	 * Returns true if the biome present at the location of the entity that is dropping loot matches the value.
	 */
	condition?: string;
	/**
	 * Biome tag to check.
	 */
	tag?: string;
}
/**
 * Checks the variant value of the current actor.
 */
export interface HasVariant {
	condition: "has_variant";
	/**
	 * Expected variant identifier.
	 */
	value?: number;
}
/**
 * Checks whether the current actor exposes a property in the given domain.
 */
export interface HasProperty {
	condition: "has_property";
	/**
	 * Property domain identifier.
	 */
	domain: string;
}
/**
 * Checks whether a boolean property matches the requested value.
 */
export interface BoolProperty {
	condition: "bool_property";
	/**
	 * Property domain identifier.
	 */
	domain: string;
	/**
	 * Expected boolean value.
	 */
	value: boolean;
}
/**
 * Checks whether an integer property matches the requested value.
 */
export interface IntProperty {
	condition: "int_property";
	/**
	 * Property domain identifier.
	 */
	domain: string;
	/**
	 * Expected integer value.
	 */
	value: number;
}
/**
 * Checks whether a float property matches the requested value.
 */
export interface FloatProperty {
	condition: "float_property";
	/**
	 * Property domain identifier.
	 */
	domain: string;
	/**
	 * Expected float value.
	 */
	value: number;
}
/**
 * Checks whether an enum property matches the requested value.
 */
export interface EnumProperty {
	condition: "enum_property";
	/**
	 * Property domain identifier.
	 */
	domain: string;
	/**
	 * Expected enumeration value.
	 */
	value: string;
}
/**
 * Returns the condition true if the block of the loot table was broken with a specific item.
 */
export interface MatchTool {
	/**
	 * UNDOCUMENTED.
	 */
	condition: "match_tool";
	item?: ItemIdentifier;
	count?: IntOrRange;
	durability?: IntOrRange;
	/**
	 * List of enchantments to check for
	 */
	enchantments?: {
		/**
		 * The enchantment ID to check for
		 */
		enchantment:
			| "protection"
			| "fire_protection"
			| "feather_falling"
			| "blast_protection"
			| "projectile_protection"
			| "thorns"
			| "respiration"
			| "depth_strider"
			| "aqua_affinity"
			| "sharpness"
			| "smite"
			| "bane_of_arthropods"
			| "knockback"
			| "fire_aspect"
			| "looting"
			| "efficiency"
			| "silk_touch"
			| "unbreaking"
			| "fortune"
			| "power"
			| "punch"
			| "flame"
			| "infinity"
			| "luck_of_the_sea"
			| "lure"
			| "frost_walker"
			| "mending"
			| "binding"
			| "vanishing"
			| "impaling"
			| "riptide"
			| "loyalty"
			| "channeling"
			| "multishot"
			| "piercing"
			| "quick_charge"
			| "soul_speed"
			| "swift_sneak"
			| "wind_burst"
			| "density"
			| "breach";
		levels?: Levels;
	}[];
	/**
	 * List of tags the item must have
	 */
	"minecraft:match_tool_filter_all"?: string[];
	/**
	 * List of tags the item must NOT have
	 */
	"minecraft:match_tool_filter_none"?: string[];
	/**
	 * List of tags the item must have at least one of
	 */
	"minecraft:match_tool_filter_any"?: string[];
}
/**
 * The level of the enchantment
 */
export interface Levels {
	/**
	 * The minimum level of the enchantment
	 */
	range_min?: number;
	/**
	 * The maximum level of the enchantment
	 */
	range_max?: number;
}
/**
 * Returns the condition true if the actor's mark variant is matched to the value.
 */
export interface ConditionsHasMarkVariant {
	/**
	 * Returns the condition true if the actor's mark variant is matched to the value.
	 */
	condition?: string;
	/**
	 * Tests for the actor's mark variant (if it has one).
	 */
	value?: number;
}
/**
 * Returns the condition true if the actor of the loot table is killed by player or entities that has owner.
 */
export interface KilledByPlayer {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
}
/**
 * Returns the condition true if the actor of the loot table is killed by player or entities that has owner.
 */
export interface KilledByPlayerOrPets {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
}
/**
 * Returns the condition true if the actor of the loot table is killed by a specific entity type.
 */
export interface KilledByEntity {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * The entity type to match
	 */
	entity_type?: string;
}
/**
 * Allows checking which entity type applied damage to an entity that is dropping loot.
 */
export interface DamagedByEntity {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * The entity type to match
	 */
	entity_type?: string;
}
/**
 * Checks whether the source entity matches the supplied identifier.
 */
export interface EntityKilled {
	condition: "entity_killed";
	/**
	 * Entity identifier expected for the killer/victim.
	 */
	entity_type: string;
}
/**
 * Sets a random chance of the specified value.
 */
export interface RandomChance {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * UNDOCUMENTED.
	 */
	chance?: number;
	/**
	 * The maximum random chance value allowed.
	 */
	max_chance?: number;
}
/**
 * Sets a random chance of the specified value. Looting enchantment increase the random chance multiplier.
 */
export interface RandomChanceWithLooting {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * The random chance of the value.
	 */
	chance?: number;
	/**
	 * The multiplier for the chance if the target entity has the looting enchant that affects the actor.
	 */
	looting_multiplier?: number;
}
/**
 * Sets a random chance of the specified value based on the level difficulty.
 */
export interface RandomDifficultyChance {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * The default random chance if the level difficulty is not assigned.
	 */
	default_chance?: number;
	/**
	 * The default random chance if the level difficulty is in easy. Omitting this field will set the value to `default_chance` field.
	 */
	easy?: number;
	/**
	 * The default random chance if the level difficulty is in hard. Omitting this field will set the value to `default_chance` field.
	 */
	hard?: number;
	/**
	 * The default random chance if the level difficulty is in normal. Omitting this field will set the value to `default_chance` field.
	 */
	normal?: number;
	/**
	 * The default random chance if the level difficulty is in peaceful. Omitting this field will set the value to `default_chance` field.
	 */
	peaceful?: number;
}
/**
 * Passes with a probability scaled by the world's regional difficulty multiplier. The regional difficulty is based on dimension, world difficulty and moon brightness.
 */
export interface RandomRegionalDifficultyChance {
	condition: "random_regional_difficulty_chance";
	/**
	 * Base probability (0-1) before scaling by the regional difficulty multiplier.
	 */
	max_chance?: number;
}
/**
 * Allows checking which vehicle entity type is being ridden by the damaged entity that is dropping loot
 */
export interface PassengerOfEntity {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
	/**
	 * The entity type to match
	 */
	entity_type?: string;
}
/**
 * Allows checking if the entity that is dropping loot is a baby
 */
export interface IsBaby {
	/**
	 * UNDOCUMENTED.
	 */
	condition?: string;
}
/**
 * The function looting_enchant.
 */
export interface LootingEnchant {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "looting_enchant";
	count?: Count;
}
/**
 * UNDOCUMENTED.
 */
export interface Count {
	min?: number;
	max?: number;
}
/**
 * The function random_aux_value.
 */
export interface RandomAuxValue {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "random_aux_value";
	values?: Values;
}
/**
 * UNDOCUMENTED.
 */
export interface Values {
	/**
	 * UNDOCUMENTED.
	 */
	min?: number;
	/**
	 * UNDOCUMENTED.
	 */
	max?: number;
}
/**
 * The function random_block_state.
 */
export interface RandomBlockState {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "random_block_state";
	/**
	 * UNDOCUMENTED.
	 */
	block_state?: string;
	values?: Values1;
}
/**
 * UNDOCUMENTED.
 */
export interface Values1 {
	min?: number;
	max?: number;
}
/**
 * The function set_actor_id.
 */
export interface SetActorId {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_actor_id";
	/**
	 * UNDOCUMENTED.
	 */
	id?: string;
}
/**
 * The function set_armor_trim.
 */
export interface SetArmorTrim {
	/**
	 * UNDOCUMENTED.
	 */
	function: "set_armor_trim";
	/**
	 * Trim's material
	 */
	material: "amethyst" | "copper" | "diamond" | "emerald" | "gold" | "iron" | "lapis" | "netherite" | "quartz" | "redstone" | "resin";
	/**
	 * Trim pattern
	 */
	pattern:
		| "sentry"
		| "vex"
		| "wild"
		| "coast"
		| "dune"
		| "wayfinder"
		| "shaper"
		| "raiser"
		| "host"
		| "ward"
		| "silence"
		| "tide"
		| "snout"
		| "rib"
		| "eye"
		| "spire"
		| "flow"
		| "bolt";
}
/**
 * The function set_banner_details.
 */
export interface SetBannerDetails {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_banner_details";
	/**
	 * UNDOCUMENTED.
	 */
	type?: number;
}
/**
 * The function set_book_contents.
 */
export interface SetBookContents {
	/**
	 * UNDOCUMENTED.
	 */
	function: "set_book_contents";
	/**
	 * UNDOCUMENTED.
	 */
	author: string;
	/**
	 * UNDOCUMENTED.
	 */
	title: string;
	/**
	 * UNDOCUMENTED.
	 */
	pages: string[];
}
/**
 * The function set_count.
 */
export interface SetCount {
	/**
	 * UNDOCUMENTED.
	 */
	add?: boolean;
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_count";
	count?: IntOrRange;
}
/**
 * The function set_damage.
 */
export interface SetDamage {
	/**
	 * UNDOCUMENTED.
	 */
	add?: boolean;
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_damage";
	damage?: IntOrRange;
}
/**
 * The function set_data.
 */
export interface SetData {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_data";
	data?: IntOrRange;
}
/**
 * The function set_data_from_color_index.
 */
export interface SetDataFromColorIndex {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_data_from_color_index";
}
/**
 * Configures the amplifier value applied to the ominous bottle item.
 */
export interface SetOminousBottleAmplifier {
	function: "set_ominous_bottle_amplifier";
	amplifier: IntOrRange;
}
/**
 * Configures suspicious stew status effects.
 */
export interface SetStewEffect {
	function: "set_stew_effect";
	/**
	 * @minItems 1
	 */
	effects: [
		{
			/**
			 * Numeric effect identifier.
			 */
			id: number;
			/**
			 * Optional duration in ticks for the effect.
			 */
			duration?: number;
		},
		...{
			/**
			 * Numeric effect identifier.
			 */
			id: number;
			/**
			 * Optional duration in ticks for the effect.
			 */
			duration?: number;
		}[]
	];
}
/**
 * The function trader_material_type.
 */
export interface TraderMaterialType {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "trader_material_type";
}
/**
 * The function random_dye.
 */
export interface FunctionsTraderMaterialType {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "random_dye";
}
/**
 * The function set_lore.
 */
export interface SetLore {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_lore";
	/**
	 * UNDOCUMENTED.
	 */
	lore?: string[];
}
/**
 * The function set_name.
 */
export interface SetName {
	/**
	 * UNDOCUMENTED.
	 */
	function?: "set_name";
	/**
	 * UNDOCUMENTED.
	 */
	name?: string;
}
/**
 * The function set_potion.
 */
export interface FunctionsSetLore {
	/**
	 * This function sets the potion type of compatible items with a potion id..
	 */
	function?: "set_lore";
	/**
	 * ID of the potion to set.
	 */
	id?:
		| "water"
		| "mundane"
		| "long_mundane"
		| "thick"
		| "awkward"
		| "nightvision"
		| "long_nightvision"
		| "invisibility"
		| "long_invisibility"
		| "leaping"
		| "long_leaping"
		| "strong_leaping"
		| "fire_resistance"
		| "long_fire_resistance"
		| "swiftness"
		| "long_swiftness"
		| "strong_swiftness"
		| "slowness"
		| "long_slowness"
		| "strong_slowness"
		| "water_breathing"
		| "long_water_breathing"
		| "healing"
		| "strong_healing"
		| "harming"
		| "strong_harming"
		| "poison"
		| "long_poison"
		| "strong_poison"
		| "regeneration"
		| "long_regeneration"
		| "strong_regeneration"
		| "strength"
		| "long_strength"
		| "strong_strength"
		| "weakness"
		| "long_weakness"
		| "wither"
		| "turtle_master"
		| "long_turtle_master"
		| "strong_turtle_master"
		| "slow_falling"
		| "long_slow_falling"
		| "wind_charged"
		| "weaving"
		| "oozing"
		| "infested";
}
/**
 * The function specific_enchants.
 */
export interface SpecificEnchants {
	/**
	 * Specific enchants.
	 */
	function?: "specific_enchants";
	/**
	 * A enchanting specification.
	 */
	enchants?: IDEnchantment | Enchantment | Enchantment[];
}
export interface Enchantment {
	id?: IDEnchantment;
	level?: number | [] | [number] | [number, number];
}
export interface Group {
	num_to_select?: number;
	trades?: Trades;
}
