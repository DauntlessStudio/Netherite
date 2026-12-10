import type * as Generated from "./generated/server_block.ts";
import type { Override } from "./open.ts";

/**
 * `minecraft:redstone_producer`: the block produces a redstone signal. `strongly_powered_face` is a single face (the
 * schema types it as a list).
 */
export type BlockRedstoneProducer = Omit<Generated.RedstoneProducer, "strongly_powered_face"> & { strongly_powered_face?: BlockFace };
/**
 * A block's components (`minecraft:block` > `components`, or a permutation's `components`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_block.ts`.
 */
export type BlockComponents = Override<Generated.Component, { "minecraft:redstone_producer"?: BlockRedstoneProducer }>;

/** An `[x, y, z]` vector. */
export type BlockVector = [number, number, number];
/** A block face, as used by `minecraft:redstone_producer`. */
export type BlockFace = NonNullable<Generated.RedstoneProducer["connected_faces"]>[number];
/** How a block reacts to pistons, as used by `minecraft:movable`. */
export type BlockMovementType = Generated.Movable["movement_type"];
/** The offset of one axis of `minecraft:random_offset`. */
export type BlockRandomOffsetEntry = Generated.ComponentsEntry;

/** `minecraft:block_entity` */
export type BlockBlockEntity = NonNullable<BlockComponents["minecraft:block_entity"]>;
/** `minecraft:chest_obstruction` */
export type BlockChestObstruction = NonNullable<BlockComponents["minecraft:chest_obstruction"]>;
/** `minecraft:collision_box` */
export type BlockCollisionBox = NonNullable<BlockComponents["minecraft:collision_box"]>;
/** `minecraft:connection_rule` */
export type BlockConnectionRule = NonNullable<BlockComponents["minecraft:connection_rule"]>;
/** `minecraft:crafting_table` */
export type BlockCraftingTable = NonNullable<BlockComponents["minecraft:crafting_table"]>;
/** `minecraft:destructible_by_explosion` */
export type BlockDestructibleByExplosion = NonNullable<BlockComponents["minecraft:destructible_by_explosion"]>;
/** `minecraft:destructible_by_mining` */
export type BlockDestructibleByMining = NonNullable<BlockComponents["minecraft:destructible_by_mining"]>;
/** `minecraft:destruction_particles` */
export type BlockDestructionParticles = NonNullable<BlockComponents["minecraft:destruction_particles"]>;
/** `minecraft:display_name` */
export type BlockDisplayName = NonNullable<BlockComponents["minecraft:display_name"]>;
/** `minecraft:embedded_visual` */
export type BlockEmbeddedVisual = NonNullable<BlockComponents["minecraft:embedded_visual"]>;
/** `minecraft:enchantment_power_transmitter` */
export type BlockEnchantmentPowerTransmitter = NonNullable<BlockComponents["minecraft:enchantment_power_transmitter"]>;
/** `minecraft:flammable` */
export type BlockFlammable = NonNullable<BlockComponents["minecraft:flammable"]>;
/** `minecraft:flower_pottable` */
export type BlockFlowerPottable = NonNullable<BlockComponents["minecraft:flower_pottable"]>;
/** `minecraft:friction` */
export type BlockFriction = NonNullable<BlockComponents["minecraft:friction"]>;
/** `minecraft:geometry` */
export type BlockGeometry = NonNullable<BlockComponents["minecraft:geometry"]>;
/** `minecraft:instrument_sound` */
export type BlockInstrumentSound = NonNullable<BlockComponents["minecraft:instrument_sound"]>;
/** `minecraft:item_visual` */
export type BlockItemVisual = NonNullable<BlockComponents["minecraft:item_visual"]>;
/** `minecraft:leashable` */
export type BlockLeashable = NonNullable<BlockComponents["minecraft:leashable"]>;
/** `minecraft:light_dampening` */
export type BlockLightDampening = NonNullable<BlockComponents["minecraft:light_dampening"]>;
/** `minecraft:light_emission` */
export type BlockLightEmission = NonNullable<BlockComponents["minecraft:light_emission"]>;
/** `minecraft:liquid_detection` */
export type BlockLiquidDetection = NonNullable<BlockComponents["minecraft:liquid_detection"]>;
/** `minecraft:loot` */
export type BlockLoot = NonNullable<BlockComponents["minecraft:loot"]>;
/** `minecraft:map_color` */
export type BlockMapColor = NonNullable<BlockComponents["minecraft:map_color"]>;
/** `minecraft:material_instances` */
export type BlockMaterialInstances = NonNullable<BlockComponents["minecraft:material_instances"]>;
/** `minecraft:movable` */
export type BlockMovable = NonNullable<BlockComponents["minecraft:movable"]>;
/** `minecraft:neighbor_change` */
export type BlockNeighborChange = NonNullable<BlockComponents["minecraft:neighbor_change"]>;
/** `minecraft:placement_filter` */
export type BlockPlacementFilter = NonNullable<BlockComponents["minecraft:placement_filter"]>;
/** `minecraft:precipitation_interactions` */
export type BlockPrecipitationInteractions = NonNullable<BlockComponents["minecraft:precipitation_interactions"]>;
/** `minecraft:random_offset` */
export type BlockRandomOffset = NonNullable<BlockComponents["minecraft:random_offset"]>;
/** `minecraft:redstone_conductivity` */
export type BlockRedstoneConductivity = NonNullable<BlockComponents["minecraft:redstone_conductivity"]>;
/** `minecraft:redstone_consumer` */
export type BlockRedstoneConsumer = NonNullable<BlockComponents["minecraft:redstone_consumer"]>;
/** `minecraft:replaceable` */
export type BlockReplaceable = NonNullable<BlockComponents["minecraft:replaceable"]>;
/** `minecraft:selection_box` */
export type BlockSelectionBox = NonNullable<BlockComponents["minecraft:selection_box"]>;
/** `minecraft:sound` */
export type BlockSound = NonNullable<BlockComponents["minecraft:sound"]>;
/** `minecraft:support` */
export type BlockSupport = NonNullable<BlockComponents["minecraft:support"]>;
/** `minecraft:tags` */
export type BlockTags = NonNullable<BlockComponents["minecraft:tags"]>;
/** `minecraft:transformation` */
export type BlockTransformation = NonNullable<BlockComponents["minecraft:transformation"]>;
/** `minecraft:vibration_properties` */
export type BlockVibrationProperties = NonNullable<BlockComponents["minecraft:vibration_properties"]>;
/** `minecraft:custom_components` */
export type BlockCustomComponents = NonNullable<BlockComponents["minecraft:custom_components"]>;
/** `minecraft:tick` */
export type BlockTick = NonNullable<BlockComponents["minecraft:tick"]>;
/** `minecraft:entity_fall_on` */
export type BlockEntityFallOn = NonNullable<BlockComponents["minecraft:entity_fall_on"]>;
