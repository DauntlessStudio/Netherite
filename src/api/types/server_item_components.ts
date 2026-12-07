import type * as Generated from "./generated/server_item.ts";
import type { OpenString, Override } from "./open.ts";

type GeneratedComponents = NonNullable<Generated.Item["components"]>;

/** The equipment slot of `minecraft:wearable`. Known slots autocomplete, but any string is accepted. */
export type ServerItemWearableSlot = OpenString<NonNullable<Generated.Wearable["slot"]>>;
/** `minecraft:wearable`: lets the item be worn in an equipment slot. */
export type ServerItemWearable = Omit<Generated.Wearable, "slot"> & { slot?: ServerItemWearableSlot };
/**
 * `minecraft:block_placer`: the item places a block. `use_on` lists block identifiers or descriptors; the schema only
 * allows `{ tags }` objects.
 */
export type ServerItemBlockPlacer = Omit<Generated.BlockPlacer, "use_on"> & { use_on?: Generated.BlockReference[] };
/** A threshold of `minecraft:durability_sensor`: the effects emitted when durability falls to `durability`. */
export interface ServerItemDurabilityThreshold {
    durability?: number;
    particle_type?: string;
    sound_event?: string;
}
/** `minecraft:durability_sensor`: emits effects as the item is damaged. The schema doesn't list `durability_thresholds`. */
export type ServerItemDurabilitySensor = Generated.DurabilitySensor & { durability_thresholds?: ServerItemDurabilityThreshold[] };
/** `minecraft:hover_text_color`: the color of the item's name in its hover text, such as `gold`. The schema doesn't list it. */
export type ServerItemHoverTextColor = string;

/**
 * The components of an item (`minecraft:item` > `components`).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_item.ts`.
 */
export type ServerItemComponents = Override<GeneratedComponents, {
    "minecraft:wearable"?: ServerItemWearable;
    "minecraft:hover_text_color"?: ServerItemHoverTextColor;
    "minecraft:block_placer"?: ServerItemBlockPlacer;
    "minecraft:durability_sensor"?: ServerItemDurabilitySensor;
}>;

/** `minecraft:allow_off_hand` */
export type ServerItemAllowOffHand = NonNullable<GeneratedComponents["minecraft:allow_off_hand"]>;
/** `minecraft:bundle_interaction` */
export type ServerItemBundleInteraction = NonNullable<GeneratedComponents["minecraft:bundle_interaction"]>;
/** `minecraft:can_destroy_in_creative` */
export type ServerItemCanDestroyInCreative = NonNullable<GeneratedComponents["minecraft:can_destroy_in_creative"]>;
/** `minecraft:compostable` */
export type ServerItemCompostable = NonNullable<GeneratedComponents["minecraft:compostable"]>;
/** `minecraft:cooldown` */
export type ServerItemCooldown = NonNullable<GeneratedComponents["minecraft:cooldown"]>;
/** `minecraft:custom_components` */
export type ServerItemCustomComponents = NonNullable<GeneratedComponents["minecraft:custom_components"]>;
/** `minecraft:damage` */
export type ServerItemDamage = NonNullable<GeneratedComponents["minecraft:damage"]>;
/** `minecraft:damage_absorption` */
export type ServerItemDamageAbsorption = NonNullable<GeneratedComponents["minecraft:damage_absorption"]>;
/** `minecraft:digger` */
export type ServerItemDigger = NonNullable<GeneratedComponents["minecraft:digger"]>;
/** `minecraft:display_name` */
export type ServerItemDisplayName = NonNullable<GeneratedComponents["minecraft:display_name"]>;
/** `minecraft:durability` */
export type ServerItemDurability = NonNullable<GeneratedComponents["minecraft:durability"]>;
/** `minecraft:dyeable` */
export type ServerItemDyeable = NonNullable<GeneratedComponents["minecraft:dyeable"]>;
/** `minecraft:enchantable` */
export type ServerItemEnchantable = NonNullable<GeneratedComponents["minecraft:enchantable"]>;
/** `minecraft:entity_placer` */
export type ServerItemEntityPlacer = NonNullable<GeneratedComponents["minecraft:entity_placer"]>;
/** `minecraft:fire_resistant` */
export type ServerItemFireResistant = NonNullable<GeneratedComponents["minecraft:fire_resistant"]>;
/** `minecraft:food` */
export type ServerItemFood = NonNullable<GeneratedComponents["minecraft:food"]>;
/** `minecraft:fuel` */
export type ServerItemFuel = NonNullable<GeneratedComponents["minecraft:fuel"]>;
/** `minecraft:glint` */
export type ServerItemGlint = NonNullable<GeneratedComponents["minecraft:glint"]>;
/** `minecraft:hand_equipped` */
export type ServerItemHandEquipped = NonNullable<GeneratedComponents["minecraft:hand_equipped"]>;
/** `minecraft:icon` */
export type ServerItemIcon = NonNullable<GeneratedComponents["minecraft:icon"]>;
/** `minecraft:interact_button` */
export type ServerItemInteractButton = NonNullable<GeneratedComponents["minecraft:interact_button"]>;
/** `minecraft:kinetic_weapon` */
export type ServerItemKineticWeapon = NonNullable<GeneratedComponents["minecraft:kinetic_weapon"]>;
/** `minecraft:liquid_clipped` */
export type ServerItemLiquidClipped = NonNullable<GeneratedComponents["minecraft:liquid_clipped"]>;
/** `minecraft:max_stack_size` */
export type ServerItemMaxStackSize = NonNullable<GeneratedComponents["minecraft:max_stack_size"]>;
/** `minecraft:piercing_weapon` */
export type ServerItemPiercingWeapon = NonNullable<GeneratedComponents["minecraft:piercing_weapon"]>;
/** `minecraft:projectile` */
export type ServerItemProjectile = NonNullable<GeneratedComponents["minecraft:projectile"]>;
/** `minecraft:record` */
export type ServerItemRecord = NonNullable<GeneratedComponents["minecraft:record"]>;
/** `minecraft:rarity` */
export type ServerItemRarity = NonNullable<GeneratedComponents["minecraft:rarity"]>;
/** `minecraft:repairable` */
export type ServerItemRepairable = NonNullable<GeneratedComponents["minecraft:repairable"]>;
/** `minecraft:shooter` */
export type ServerItemShooter = NonNullable<GeneratedComponents["minecraft:shooter"]>;
/** `minecraft:should_despawn` */
export type ServerItemShouldDespawn = NonNullable<GeneratedComponents["minecraft:should_despawn"]>;
/** `minecraft:stacked_by_data` */
export type ServerItemStackedByData = NonNullable<GeneratedComponents["minecraft:stacked_by_data"]>;
/** `minecraft:storage_item` */
export type ServerItemStorageItem = NonNullable<GeneratedComponents["minecraft:storage_item"]>;
/** `minecraft:storage_weight_limit` */
export type ServerItemStorageWeightLimit = NonNullable<GeneratedComponents["minecraft:storage_weight_limit"]>;
/** `minecraft:storage_weight_modifier` */
export type ServerItemStorageWeightModifier = NonNullable<GeneratedComponents["minecraft:storage_weight_modifier"]>;
/** `minecraft:swing_duration` */
export type ServerItemSwingDuration = NonNullable<GeneratedComponents["minecraft:swing_duration"]>;
/** `minecraft:swing_sounds` */
export type ServerItemSwingSounds = NonNullable<GeneratedComponents["minecraft:swing_sounds"]>;
/** `minecraft:tags` */
export type ServerItemTags = NonNullable<GeneratedComponents["minecraft:tags"]>;
/** `minecraft:throwable` */
export type ServerItemThrowable = NonNullable<GeneratedComponents["minecraft:throwable"]>;
/** `minecraft:use_animation` */
export type ServerItemUseAnimation = NonNullable<GeneratedComponents["minecraft:use_animation"]>;
/** `minecraft:use_modifiers` */
export type ServerItemUseModifiers = NonNullable<GeneratedComponents["minecraft:use_modifiers"]>;
