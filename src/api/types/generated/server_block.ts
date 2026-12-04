/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/blocks/blocks.json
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
 * A minecraft block identifier.
 */
export type BlockIdentifier = string;
/**
 * Determines which category this block/item will be placed under in the inventory and crafting table container screens.
 */
export type Category = "construction" | "equipment" | "items" | "nature" | "none";
/**
 * @minItems 1
 * @maxItems 16
 */
export type Enum = Enum1 & Enum2;
export type Enum1 = boolean[] | number[] | string[];
export type Enum2 = [
	{
		[k: string]: unknown;
	},
	...{
		[k: string]: unknown;
	}[]
];
/**
 * A minecraft block reference.
 */
export type BlockReference = BlockIdentifier | BlockReference1;
/**
 * Molang definition.
 */
export type Molang = string;
/**
 * This component can be specified as a Boolean. If this component is omitted, the default value for this component is true, which will give your block the default values for its parameters (a collision box the size/shape of a regular block).
 */
export type CollisionBox = boolean | Entry | Entry[];
export type Entry =
	| {
			/**
			 * Minimal position of the bounds of the collision box. origin is specified as [x, y, z] and must be in the range (-8, 0, -8) to (8, 16, 8), inclusive.
			 */
			origin: [] | [number] | [number, number] | [number, number, number];
			/**
			 * Size of each side of the collision box. Size is specified as [x, y, z]. origin + size must be in the range (-8, 0, -8) to (8, 16, 8), inclusive.
			 */
			size: [] | [number] | [number, number] | [number, number, number];
	  }
	| {
			/**
			 * Minimal position of the bounds of the collision box. [0, 0, 0] is the bottom-left of the cube.
			 */
			min: [] | [number] | [number, number] | [number, number, number];
			/**
			 * Maximum position of the bounds of the collision box. [16, 16, 16] is the top-right of the cube.
			 */
			max: [] | [number] | [number, number] | [number, number, number];
	  };
/**
 * Describes the destructible by explosion properties for this block. If set to true, the block will have the default explosion resistance. If set to false, this block is indestructible by explosion. If the component is omitted, the block will have the default explosion resistance.
 */
export type DestructibleByExplosion =
	| boolean
	| {
			/**
			 * Describes how resistant the block is to explosion. Greater values mean the block is less likely to break when near an explosion (or has higher resistance to explosions). The scale will be different for different explosion power levels. A negative value or 0 means it will easily explode; larger numbers increase level of resistance.
			 */
			explosion_resistance?: number;
	  };
/**
 * Describes the destructible by mining properties for this block. If set to true, the block will take the default number of seconds to destroy. If set to false, this block is indestructible by mining. If the component is omitted, the block will take the default number of seconds to destroy.
 */
export type DestructibleByMining =
	| boolean
	| {
			/**
			 * Sets the number of seconds it takes to destroy the block with base equipment. Greater numbers result in greater mining times.
			 */
			seconds_to_destroy?: number;
			/**
			 * Optional array of objects to describe item-specific block destroy speeds.
			 *
			 * @minItems 1
			 */
			item_specific_speeds?: [ItemSpecificDestroySpeed, ...ItemSpecificDestroySpeed[]];
	  };
/**
 * Tint multiplied to the color.
 */
export type TintMethod = "none" | "default_foliage" | "birch_foliage" | "evergreen_foliage" | "dry_foliage" | "grass" | "water";
/**
 * Specifies the language file key that maps to what text will be displayed when you hover over the block in your inventory and hotbar. If the string given can not be resolved as a loc string, the raw string given will be displayed. If this component is omitted, the name of the block will be used as the display name.
 */
export type DisplayName = string;
/**
 * Describes the enchantment power transmission properties of this block.
 */
export type EnchantmentPowerTransmitter = boolean;
/**
 * Describes the flammable properties for this block. If set to true, default values are used. If set to false, or if this component is omitted, the block will not be able to catch on fire naturally from neighbors, but it can still be directly ignited.
 */
export type Flammable =
	| boolean
	| {
			/**
			 * A modifier affecting the chance that this block will catch flame when next to a fire. Values are greater than or equal to 0, with a higher number meaning more likely to catch on fire
			 */
			catch_chance_modifier?: number;
			/**
			 * A modifier affecting the chance that this block will be destroyed by flames when on fire.
			 */
			destroy_chance_modifier?: number;
			/**
			 * Determines lava fire consideration. "always" includes this block when lava attempts to spread fire (triggered by adjacent block changes), but normal fire-placement rules still apply.
			 * "never" excludes this block from that check.
			 */
			lava_flammable?: "always" | "never";
	  };
/**
 * Describes the friction for this block in a range of (0.0-0.9). Friction affects an entity's movement speed when it travels on the block. Greater value results in more friction.
 */
export type Friction = number;
/**
 * The description identifier of the geometry file to use to render this block. This identifier must match an existing geometry identifier in any of the currently loaded resource packs.
 */
export type Geometry =
	| unknown
	| {
			identifier: IdentifierRef;
			bone_visibility?: BoneVisibility;
			/**
			 * The description identifier of the block culling rule or voxel shape used to cull this block. This identifier must match an existing block culling rule or voxel shape identifier in any of the currently loaded resource or behavior packs.
			 */
			culling?: string;
			/**
			 * A string that allows culling rule to group multiple blocks together when comparing them.
			 */
			culling_layer?: string;
			/**
			 * The voxel shape used for culling adjacent block faces.
			 */
			culling_shape?: string;
			n_way_visual_rotation?: NWayVisualRotation;
			uv_lock?: boolean | [string, ...string[]];
	  };
export type IdentifierRef = unknown & IdentifierRef2 & IdentifierRef1 & IdentifierRef2;
export type IdentifierRef2 = string;
export type IdentifierRef1 =
	| unknown
	| ("minecraft:geometry.cross" | "minecraft:geometry.full_block" | "minecraft:geometry.full_block_v1")
	| (
			| "minecraft:geometry.icicle_base"
			| "minecraft:geometry.shelf_mushroom_large"
			| "minecraft:geometry.shelf_mushroom_small"
			| "minecraft:geometry.straw_bed_foot"
			| "minecraft:geometry.straw_bed_head"
	  )
	| "minecraft:geometry.disc_press";
/**
 * The instrument sound to be played
 */
export type Face = string;
/**
 * The amount that light will be dampened when it passes through the block, in a range (0-15). Higher value means the light will be dampened more.
 */
export type LightDampening = number;
/**
 * The amount of light this block will emit in a range (0-15). Higher value means more light will be emitted.
 */
export type LightEmission = number;
/**
 * The path to the loot table, relative to the behavior pack.
 */
export type Loot = string;
/**
 * Sets the color of the block when rendered to a map. The color is represented as a hex value in the format "#RRGGBB". May also be expressed as an array of [R, G, B] from 0 to 255. If this component is omitted, the block will not show up on the map.
 */
export type MapColor =
	| Color
	| {
			color: Color;
			tint_method?: TintMethod;
	  };
export type Color = string | [] | [number] | [number, number] | [number, number, number];
/**
 * Defines the area of the block that is selected by the player's cursor. If set to true, default values are used. If set to false, this block is not selectable by the player's cursor. If this component is omitted, default values are used.
 */
export type SelectionBox =
	| boolean
	| {
			/**
			 * Minimal position of the bounds of the selection box. "origin" is specified as [x, y, z] and must be in the range (-8, 0, -8) to (8, 16, 8), inclusive.
			 */
			origin?: [] | [number] | [number, number] | [number, number, number];
			/**
			 * Size of each side of the selection box. Size is specified as [x, y, z]. "origin" + "size" must be in the range (-8, 0, -8) to (8, 16, 8), inclusive.
			 */
			size?: [] | [number] | [number, number] | [number, number, number];
	  };
/**
 * Use this component to define tags, vanilla or custom. Valid tags are of the format "namespace:tag_name". The array of tags must be non-empty.
 *
 * @minItems 1
 */
export type Tags = [
	(
		| (
				| "minecraft:diamond_tier_destructible"
				| "minecraft:iron_tier_destructible"
				| "minecraft:is_axe_item_destructible"
				| "minecraft:is_hoe_item_destructible"
				| "minecraft:is_mace_item_destructible"
				| "minecraft:is_pickaxe_item_destructible"
				| "minecraft:is_shears_item_destructible"
				| "minecraft:is_shovel_item_destructible"
				| "minecraft:is_sword_item_destructible"
				| "minecraft:netherite_tier_destructible"
				| "minecraft:stone_tier_destructible"
				| "minecraft:has_fence_connections"
				| "minecraft:cornerable_stairs"
		  )
		| string
	),
	...(
		| (
				| "minecraft:diamond_tier_destructible"
				| "minecraft:iron_tier_destructible"
				| "minecraft:is_axe_item_destructible"
				| "minecraft:is_hoe_item_destructible"
				| "minecraft:is_mace_item_destructible"
				| "minecraft:is_pickaxe_item_destructible"
				| "minecraft:is_shears_item_destructible"
				| "minecraft:is_shovel_item_destructible"
				| "minecraft:is_sword_item_destructible"
				| "minecraft:netherite_tier_destructible"
				| "minecraft:stone_tier_destructible"
				| "minecraft:has_fence_connections"
				| "minecraft:cornerable_stairs"
		  )
		| string
	)[]
];
/**
 * Used to register custom components.
 */
export type CustomComponents = string[];
/**
 * The minecraft molang definition that results in a boolean.
 */
export type MolangBoolean = string | boolean;

/**
 * The minecraft block behavior specification.
 */
export interface ServerBlock {
	/**
	 * Allows a block to use experimental features.
	 */
	use_beta_features?: boolean;
	format_version: FormatVersion;
	"minecraft:block": BlockDefinitions;
}
/**
 * A custom block definition.
 */
export interface BlockDefinitions {
	description: BlockDescription;
	components: Component;
	/**
	 * An array of different versions of a block, allowing you to specify which components you want the block to have under certain conditions.
	 */
	permutations?: Permutation[];
}
/**
 * The description for this block.
 */
export interface BlockDescription {
	identifier: BlockIdentifier;
	menu_category?: MenuCategory;
	states?: States;
	traits?: Traits;
}
/**
 * Specifies the menu category and group for the block, which determine where this block is placed in the inventory and crafting table container screens. If this field is omitted, the block will not appear in the inventory or crafting table container screens.
 */
export interface MenuCategory {
	category: Category;
	/**
	 * A translation string of an existing group in minecraft to group this block/item under
	 */
	group?: string;
	/**
	 * Determines whether or not this item can be used with commands such as /give and /setblock. Commands can use blocks by default
	 */
	is_hidden_in_commands?: boolean;
}
/**
 * Block states are variables that can be set to different values in order to change how your block looks or behaves.
 */
export interface States {
	/**
	 * The key defines the name of a state, which must be properly namespaced. Each value is an array that contains all of the possible values of that state or an object defining a range of integers.
	 */
	[k: string]: Enum | IntegerRange;
}
export interface IntegerRange {
	values: StateIntegerValueRange;
}
export interface StateIntegerValueRange {
	/**
	 * The lowest integer this state supports. This is also used as the default state value.
	 */
	min: number;
	/**
	 * The highest integer this state supports. This cannot be more than 15 above the minimum.
	 */
	max: number;
}
/**
 * A shortcut for creators to use Vanilla block states without needing to define and manage a series of events or triggers on custom blocks
 */
export interface Traits {
	"minecraft:connection"?: Connection;
	"minecraft:placement_direction"?: PlacementDirection;
	"minecraft:placement_position"?: PlacementPosition;
	"minecraft:multi_block"?: MultiBlock;
}
/**
 * Exposes behavior like Fences or Glass Panes from Vanilla where blocks connect to other blocks around them. Using this trait with the example below adds the bool states minecraft:connection_north, minecraft:connection_east, minecraft:connection_south, and minecraft:connection_west.
 */
export interface Connection {
	/**
	 * Block states you wish to enable
	 *
	 * @minItems 1
	 */
	enabled_states: ["minecraft:cardinal_connections", ..."minecraft:cardinal_connections"[]];
}
/**
 * Contains information about the player's rotation when the block was placed.
 */
export interface PlacementDirection {
	/**
	 * Block states you wish to enable
	 *
	 * @minItems 1
	 */
	enabled_states: [
		(
			| "minecraft:cardinal_direction"
			| "minecraft:facing_direction"
			| "minecraft:corner_and_cardinal_direction"
			| "minecraft:sixteen_way_rotation"
		),
		...(
			| "minecraft:cardinal_direction"
			| "minecraft:facing_direction"
			| "minecraft:corner_and_cardinal_direction"
			| "minecraft:sixteen_way_rotation"
		)[]
	];
	/**
	 * This rotation offset only applies to the horizontal state values
	 */
	y_rotation_offset?: 0 | 90 | 180 | 270 | 360;
	/**
	 * Decides the criteria with an array of block descriptors to determine what blocks to form a corner with. The default behavior for this field is to corner with the same block name
	 */
	blocks_to_corner_with?: BlockReference[];
}
export interface BlockReference1 {
	name?: BlockIdentifier;
	states?: States1;
	tags?: Molang;
}
export interface States1 {
	/**
	 * The key of property is the name of the block state/property, the value must be the same as the block properties accepted values.
	 */
	[k: string]: boolean | number | string;
}
/**
 * Contains information about where the player placed the block.
 */
export interface PlacementPosition {
	/**
	 * Block states you wish to enable
	 *
	 * @minItems 1
	 * @maxItems 2
	 */
	enabled_states: ["minecraft:block_face" | "minecraft:vertical_half", ...("minecraft:block_face" | "minecraft:vertical_half")[]];
}
/**
 * Used to define a block composed of multiple block parts. A multi block treats all individual parts as a single block, like Door blocks
 */
export interface MultiBlock {
	/**
	 * Block states you wish to enable
	 *
	 * @minItems 1
	 */
	enabled_states: ["minecraft:multi_block_part", ..."minecraft:multi_block_part"[]];
	/**
	 * Optionally used to initialize state 'minecraft:multi_block_part'
	 */
	parts?: number;
	/**
	 * Property used to define which direction the block parts are placed from 0 to N
	 */
	direction: "up" | "down" | "north" | "east" | "south" | "west";
}
/**
 * The components of this block.
 */
export interface Component {
	"minecraft:block_entity"?: BlockEntity;
	"minecraft:chest_obstruction"?: ChestObstruction;
	"minecraft:collision_box"?: CollisionBox;
	"minecraft:connection_rule"?: ConnectionRule;
	"minecraft:crafting_table"?: CraftingTable;
	"minecraft:destructible_by_explosion"?: DestructibleByExplosion;
	"minecraft:destructible_by_mining"?: DestructibleByMining;
	"minecraft:destruction_particles"?: DestructionParticles;
	"minecraft:display_name"?: DisplayName;
	"minecraft:embedded_visual"?: EmbeddedVisual;
	"minecraft:enchantment_power_transmitter"?: EnchantmentPowerTransmitter;
	"minecraft:flammable"?: Flammable;
	"minecraft:flower_pottable"?: FlowerPottable;
	"minecraft:friction"?: Friction;
	"minecraft:geometry"?: Geometry;
	"minecraft:instrument_sound"?: InstrumentSound;
	"minecraft:item_visual"?: ItemVisual;
	"minecraft:leashable"?: Leashable;
	"minecraft:light_dampening"?: LightDampening;
	"minecraft:light_emission"?: LightEmission;
	"minecraft:liquid_detection"?: LiquidDetection;
	"minecraft:loot"?: Loot;
	"minecraft:map_color"?: MapColor;
	"minecraft:material_instances"?: MaterialInstances;
	"minecraft:movable"?: Movable;
	"minecraft:neighbor_change"?: NeighborChange;
	"minecraft:placement_filter"?: PlacementFilter;
	"minecraft:precipitation_interactions"?: PrecipitationInteractions;
	"minecraft:random_offset"?: RandomOffset;
	"minecraft:redstone_conductivity"?: RedstoneConductivity;
	"minecraft:redstone_consumer"?: RedstoneConsumer;
	"minecraft:redstone_producer"?: RedstoneProducer;
	"minecraft:replaceable"?: Replaceable;
	"minecraft:selection_box"?: SelectionBox;
	"minecraft:sound"?: Sound;
	"minecraft:support"?: Support;
	"minecraft:tags"?: Tags;
	"minecraft:transformation"?: Transformation;
	"minecraft:vibration_properties"?: VibrationProperties;
	"minecraft:custom_components"?: CustomComponents;
	"minecraft:tick"?: Tick;
	"minecraft:entity_fall_on"?: EntityFallOn;
	[k: string]:
		| (
				| (
						| {
								[k: string]: unknown;
						  }[]
						| {
								[k: string]: {
									[k: string]: unknown;
								};
						  }
						| {
								[k: string]: unknown;
						  }
				  )[]
				| {
						[k: string]:
							| {
									[k: string]: unknown;
							  }[]
							| {
									[k: string]: {
										[k: string]: unknown;
									};
							  }
							| {
									[k: string]: unknown;
							  };
				  }
				| {
						[k: string]: unknown;
				  }
		  )
		| BlockEntity
		| ChestObstruction
		| CollisionBox
		| ConnectionRule
		| CraftingTable
		| DestructibleByExplosion
		| DestructibleByMining
		| DestructionParticles
		| DisplayName
		| EmbeddedVisual
		| EnchantmentPowerTransmitter
		| Flammable
		| FlowerPottable
		| Friction
		| Geometry
		| InstrumentSound
		| ItemVisual
		| Leashable
		| LightDampening
		| LightEmission
		| LiquidDetection
		| Loot
		| MapColor
		| MaterialInstances
		| Movable
		| NeighborChange
		| PlacementFilter
		| PrecipitationInteractions
		| RandomOffset
		| RedstoneConductivity
		| RedstoneConsumer
		| RedstoneProducer
		| Replaceable
		| SelectionBox
		| Sound
		| Support
		| Tags
		| Transformation
		| VibrationProperties
		| CustomComponents
		| Tick
		| EntityFallOn
		| undefined;
}
/**
 * An associated block-entity will be placed with the intent to provide persistent local metadata, akin to chests, spawners, signs, etc...
 */
export interface BlockEntity {
	/**
	 * Enables or disables the storing of DynamicProperties
	 */
	dynamic_properties?: boolean;
	container?: Container;
	/**
	 * [EXPERIMENTAL] Stores serialized entities in this block via scripting.
	 */
	entity_storage?: boolean;
}
/**
 * [EXPERIMENTAL] Adds a container to this block.
 */
export interface Container {
	/**
	 * Determines whether interacting with this block opens its container UI. Defaults to true. When false, normal block interaction events can run instead.
	 */
	show_ui_on_interaction?: boolean;
	/**
	 * Sets the number of slots in the container.
	 */
	slot_count: number;
	/**
	 * Optional container title, stored as a language file key or raw text.
	 */
	title?: string;
}
/**
 * Defines how a block placed above a chest or ender_chest should obstruct their opening
 */
export interface ChestObstruction {
	/**
	 * How the block should be evaluated by a chest during chest opening.
	 */
	obstruction_rule?: "always" | "never" | "shape";
}
/**
 * Allows custom blocks to define whether other blocks with connection behavior - such as fences, walls, bars, and glass panes - can try to create a connection.
 */
export interface ConnectionRule {
	/**
	 * The type of block allowed to connect to this block. Note that the "only_fences" option allows connections from all Vanilla fences excluding NetherBrick.
	 */
	accepts_connections_from?: "all" | "none" | "only_fences";
	/**
	 * The cardinal directions that connection is enabled for. Note that if "none" is specified for "accepts_connections_from", this field will not be used.
	 */
	enabled_directions?: ("east" | "north" | "south" | "west")[];
}
/**
 * Makes your block into a custom crafting table which enables the crafting table UI and the ability to craft recipes.
 */
export interface CraftingTable {
	/**
	 * Defines the tags recipes should define to be crafted on this table. Limited to 64 tags. Each tag is limited to 64 characters.
	 *
	 * @maxItems 64
	 */
	crafting_tags?: string[];
	/**
	 * Specifies the language file key that maps to what text will be displayed in the UI of this table. If the string given can not be resolved as a loc string, the raw string given will be displayed. If this field is omitted, the name displayed will default to the name specified in the "display_name" component. If this block has no "display_name" component, the name displayed will default to the name of the block.
	 */
	table_name?: string;
}
export interface ItemSpecificDestroySpeed {
	item:
		| string
		| {
				/**
				 * Molang or tag
				 */
				tags?: string;
		  };
	/**
	 * Sets the number of seconds it takes to destroy the block with base equipment. Greater numbers result in greater mining times.
	 */
	destroy_speed: number;
}
/**
 * Sets the particles that will be used when block is destroyed. This component can be omitted.
 */
export interface DestructionParticles {
	/**
	 * The texture name used for the particle.
	 */
	texture?: string;
	tint_method?: TintMethod;
	/**
	 * Number of particles to spawn on destruction
	 */
	particle_count?: number;
}
/**
 * When the component is present on the block, it defines which geometry and material_instances to use when the block is embedded into another block, eg. into a Flowerpot
 */
export interface EmbeddedVisual {
	geometry: unknown;
	material_instances: MaterialInstances;
}
/**
 * The material instances for a block. Maps face or material_instance names in a geometry file to an actual material instance. You can assign a material instance object to any of these faces: "up", "down", "north", "south", "east", "west", or "*". You can also give an instance the name of your choosing such as "my_instance", and then assign it to a face by doing "north":"my_instance".
 */
export interface MaterialInstances {
	/**
	 * The material instance for a block. Maps face or material_instance names in a geometry file to an actual material instance. You can assign a material instance object to any of these faces: "up", "down", "north", "south", "east", "west", or "*". You can also give an instance the name of your choosing such as "my_instance", and then assign it to a face by doing "north":"my_instance".
	 */
	[k: string]:
		| string
		| {
				/**
				 * Should the tint be multiplied by the alpha channel of texture (similar to grass_block's sides)?
				 */
				alpha_masked_tint?: boolean;
				/**
				 * Should this material have ambient occlusion applied when lighting? If true, shadows will be created around and underneath the block.
				 */
				ambient_occlusion?: boolean | number;
				/**
				 * Should this material be dimmed by the direction it's facing?
				 */
				face_dimming?: boolean;
				/**
				 * The render method to use. Must be one of these options: opaque - Used for a regular block texture without an alpha layer. Does not allow for transparency or translucency. double_sided - Used for completely disabling backface culling. blend - Used for a block like stained glass. Allows for transparency and translucency (slightly transparent textures). alpha_test - Used for a block like the vanilla (unstained) glass. Does not allow for translucency, only fully opaque or fully transparent textures. Also disables backface culling.
				 */
				render_method?:
					| "opaque"
					| "double_sided"
					| "blend"
					| "alpha_test"
					| "alpha_test_single_sided"
					| "blend_to_opaque"
					| "alpha_test_to_opaque"
					| "alpha_test_single_sided_to_opaque";
				/**
				 * Texture name for the material.
				 */
				texture?: string;
				/**
				 * Controls rotating the face UVs randomly based on BlockPos
				 */
				isotropic?: boolean;
				tint_method?: TintMethod;
		  };
}
/**
 * Allows a player to interact with an empty flowerpot when holding the block in order to embed it.
 */
export interface FlowerPottable {}
/**
 * A list of bones that should be visible when rendering this block. If not specified, all bones will be visible.
 */
export interface BoneVisibility {
	/**
	 * Whether or not the bone should be visible. Can be defined as a boolean or a molang expression resulting in a boolean.
	 */
	[k: string]: boolean | string;
}
/**
 * Optional object that maps x/y/z axes to block state names that drive visual-only geometry rotation.
 */
export interface NWayVisualRotation {
	/**
	 * Block state name that controls visual rotation around the x axis.
	 */
	x?: string;
	/**
	 * Block state name that controls visual rotation around the y axis.
	 */
	y?: string;
	/**
	 * Block state name that controls visual rotation around the z axis.
	 */
	z?: string;
}
/**
 * It can be used to assign an instrument to "up" and "down" faces of a block and it's permutations
 */
export interface InstrumentSound {
	up?: Face;
	down?: Face;
}
/**
 * The description identifier of the geometry and material used to render the item of this block.
 */
export interface ItemVisual {
	geometry: Geometry;
	material_instances: MaterialInstances;
}
/**
 * Allows custom blocks to receive a lead attachment, including an offset field to change the position of the leash knot.
 */
export interface Leashable {
	/**
	 * Changes the position of the leash knot
	 */
	offset?: [] | [number] | [number, number] | [number, number, number];
}
/**
 * The definitions for how a block behaves when detecting liquid. Only one rule definition is allowed per liquid type - if multiple are specified, the first will be used and the rest will be ignored.
 */
export interface LiquidDetection {
	/**
	 * @minItems 1
	 */
	detection_rules?: [DefinitionRule, ...DefinitionRule[]];
}
/**
 * The definition rule that specifies the behavior for one liquid type.
 */
export interface DefinitionRule {
	/**
	 * Whether this block can contain the liquid. For example, if the liquid type is water, this means the block can be waterlogged.
	 */
	can_contain_liquid?: boolean;
	/**
	 * The type of liquid this detection rule is for.
	 */
	liquid_type?: "water";
	/**
	 * How the block reacts to flowing water. Must be one of the following options:
	 * "blocking" - The default value for this field. The block stops the liquid from flowing.
	 * "broken" - The block is destroyed completely.
	 * "popped" - The block is destroyed and its item is spawned.
	 * "no_reaction" - The block is unaffected; visually, the liquid will flow through the block.
	 */
	on_liquid_touches?: "blocking" | "broken" | "popped" | "no_reaction";
	/**
	 * When a block contains a liquid, controls the directions in which the liquid can't flow out from the block. Also controls the directions in which a block can stop liquid flowing into it if no_reaction is set for the on_liquid_touches field. The default is an empty list; this means that liquid can flow out of all directions by default.
	 */
	stops_liquid_flowing_from_direction?: ("up" | "down" | "north" | "south" | "east" | "west" | "side" | "all")[];
	/**
	 * true means the block will use the "collision_box" to visually clip the water & false ignores liquid clipping, which will render water across the whole block
	 */
	use_liquid_clipping?: boolean;
}
/**
 * This allows for blocks to configure how they should react when moved by a piston
 */
export interface Movable {
	/**
	 * How the block reacts to being pushed by another block like a piston. Must be one of the following options:
	 * "push_pull" - The default value for this field. The block will be pushed and pulled by a piston.
	 * "push" - The block will only be pulled by a piston and will ignore a sticky piston.
	 * "popped" - The block is destroyed when moved by a piston.
	 * "immovable" - The block is unaffected by a piston.
	 */
	movement_type: "push_pull" | "push" | "popped" | "immovable";
	/**
	 * How the block should handle adjacent blocks around it when being pushed by another block like a piston. Must be one of the following options:
	 * "same" - Adjacent blocks to this block will be moved when moved. This excludes other blocks with the "same" property. This will only work with the movement_type: "push_pull".
	 * "none" - The default and will not move adjacent blocks.
	 */
	sticky?: string;
}
/**
 * Configures which neighboring block changes can trigger a block custom component event.
 */
export interface NeighborChange {
	/**
	 * The directions to observe. The all value must be used alone.
	 *
	 * @minItems 1
	 * @maxItems 6
	 */
	neighbor_directions?: (["all"] | ("up" | "down" | "north" | "south" | "west" | "east")[]) & [unknown, ...unknown[]];
}
export interface PlacementFilter {
	/**
	 * List of conditions where the block can be placed/survive. Limited to 64 conditions. Each condition is a JSON Object that must contain at least one (and can contain both) of the parameters allowed_faces or block_filter as shown below.
	 *
	 * @minItems 1
	 */
	conditions?: [PlacementFilter1, ...PlacementFilter1[]];
}
export interface PlacementFilter1 {
	/**
	 * List of any of the following strings describing which face(s) this block can be placed on: "up", "down", "north", "south", "east", "west", "side", "all". Limited to 6 faces.
	 */
	allowed_faces?: ("up" | "down" | "north" | "south" | "east" | "west" | "side" | "all")[];
	/**
	 * List of blocks that this block can be placed against in the "allowed_faces" direction. Limited to 64 blocks. Each block in this list can either be specified as a String (block name) or as a BlockDescriptor. A BlockDescriptor is an object that allows you to reference a block (or multiple blocks) based on its tags, or based on its name and states. The fields of a BlockDescriptor are described below.
	 */
	block_filter?: BlockReference[];
}
/**
 * Component that determines how the block will interact with rain and snow
 */
export interface PrecipitationInteractions {
	/**
	 * What behavior should the block have.
	 */
	precipitation_behavior: "obstruct_rain" | "obstruct_rain_accumulate_snow" | "none" | "snowlogging";
}
/**
 * This allows for blocks to randomly offset like foliage does in the Vanilla game
 */
export interface RandomOffset {
	x?: ComponentsEntry;
	y?: ComponentsEntry;
	z?: ComponentsEntry;
}
export interface ComponentsEntry {
	range?: Range;
	/**
	 * This is the equally spaced steps across the given range. Provide 0 for all possible values in the range
	 */
	steps?: number;
}
/**
 * This is the range of possible values we can pick from
 */
export interface Range {
	/**
	 * Lower bound
	 */
	min?: number;
	/**
	 * Upper bound
	 */
	max?: number;
}
/**
 * The basic redstone properties of a block; if the component is not provided the default values are used.
 */
export interface RedstoneConductivity {
	/**
	 * Specifies if redstone wire can stair-step downward on the block.
	 */
	allows_wire_to_step_down?: boolean;
	/**
	 * Specifies if the block can be powered by redstone.
	 */
	redstone_conductor?: boolean;
}
/**
 * A component describing how a block can consume and potentially propogate a redstone signal
 */
export interface RedstoneConsumer {
	/**
	 * Defines the minimum value for incoming signal stregth. If signal strength is greater than or equal to this value then the onRedstoneUpdate event is sent to Scripts.
	 */
	min_power?: number;
	/**
	 * Controls whether a signal can pass through this block or not, defaults to false
	 */
	propagates_power?: boolean;
}
/**
 * Allows the block to produce a redstone signal
 */
export interface RedstoneProducer {
	/**
	 * The strength of the redstone signal produced by this block. Valid values are from 0 to 15, where 0 means no signal and 15 is the maximum signal strength.
	 */
	power: number;
	/**
	 * The block touching this face will become strongly powered with the signal level strength of 'power'. Strongly powered blocks will power adjacent blocks. By default, the block will not strongly power any face.
	 */
	strongly_powered_face?: ("up" | "down" | "north" | "south" | "east" | "west" | "side" | "all")[];
	/**
	 * The list of faces that are considered connected to the circuit. If a face is not connected, it will not provide power to the block touching that face. By default, all faces are connected.
	 */
	connected_faces?: ("up" | "down" | "north" | "south" | "east" | "west" | "side" | "all")[];
	/**
	 * If true, the `strongly_powered_face` and `connected_faces` properties will be rotated according to the `minecraft:transformation` component.
	 */
	transform_relative?: boolean;
}
/**
 * A block with this component can be replaced when another block is placed in the same block position.
 */
export interface Replaceable {}
/**
 * It can be used to assign a set of sounds to block and its permutations similar to sound field in blocks.json
 */
export interface Sound {
	/**
	 * Sound key
	 */
	sound?: string;
}
/**
 * Defines the support shape of the block. Currently only allows for blocks to have the same shape as a Vanilla fence and Vanilla stair. To work with custom stairs, requires the use of "minecraft:vertical_half" and "minecraft:cardinal_direction" or "minecraft:facing_direction" which can be set through the "minecraft:placement_direction" block trait. Custom blocks without this component will default to unit cube support. The type of support shape for this block.
 */
export interface Support {
	/**
	 * The type of support shape for this block.
	 */
	shape: "fence" | "stair";
}
/**
 * Supports rotation, scaling, and translation
 */
export interface Transformation {
	/**
	 * Amount in degrees the block should be rotated on each axis. "rotation" is specified as [x, y, z] using floating point values and must be axis aligned, otherwise the value will be rounded to the nearest axis-aligned value.
	 */
	rotation?: [] | [number] | [number, number] | [number, number, number];
	/**
	 * Amount the block should be scaled along each axis. "scale" is specified as [x, y, z] using floating point values.
	 */
	scale?: [] | [number] | [number, number] | [number, number, number];
	/**
	 * Amount the block should be translated along each axis. "translation" is specified as [x, y, z] using floating point values.
	 */
	translation?: [] | [number] | [number, number] | [number, number, number];
	/**
	 * Offset to the pivot point around which to apply the scale. "scale_pivot" is specified as [x, y, z] using floating point values.
	 */
	scale_pivot?: [] | [number] | [number, number] | [number, number, number];
	/**
	 * Offset to the pivot point around which to apply the rotation. "rotation_pivot" is specified as [x, y, z] using floating point values.
	 */
	rotation_pivot?: [] | [number] | [number, number] | [number, number, number];
}
/**
 * Defines whether a block dampens or occludes vibrations.
 */
export interface VibrationProperties {
	/**
	 * Whether this block dampens vibrations.
	 */
	dampen_vibrations?: boolean;
	/**
	 * Whether this block occludes vibrations.
	 */
	occlude_vibrations?: boolean;
}
/**
 * Describes the component that will trigger an even at a regular interval between two values.
 */
export interface Tick {
	/**
	 * Does the event loop.
	 */
	looping?: boolean;
	/**
	 * The Range between which the component will trigger his event.
	 */
	interval_range?: [] | [number] | [number, number];
}
/**
 * Required component to use the custom component `onEntityFallOn`.
 */
export interface EntityFallOn {
	/**
	 * Sets the minimum fall distance required to trigger the custom component.
	 */
	min_fall_distance?: number;
}
/**
 * A permutation of a block, which will be applied given the condition is met.
 */
export interface Permutation {
	condition: MolangBoolean;
	components?: Component;
}
