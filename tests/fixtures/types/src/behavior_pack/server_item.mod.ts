import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerItem({
    format_version: "1.21.90",
    "minecraft:item": {
        description: { identifier: "full_item", menu_category: { category: "equipment", group: "minecraft:itemGroup.name.sword", is_hidden_in_commands: false } },
        components: {
            "minecraft:allow_off_hand": true,
            "minecraft:block_placer": { block: "$NAMESPACE:block", use_on: ["minecraft:dirt"] },
            "minecraft:bundle_interaction": { num_viewable_slots: 4 },
            "minecraft:can_destroy_in_creative": false,
            "minecraft:compostable": { composting_chance: 50 },
            "minecraft:cooldown": { category: "sword", duration: 1 },
            "minecraft:damage": 5,
            "minecraft:damage_absorption": { absorbable_causes: ["all"] },
            "minecraft:digger": { use_efficiency: true, destroy_speeds: [{ block: "minecraft:dirt", speed: 5 }, { block: { tags: "q.any_tag('stone')" }, speed: 3 }] },
            "minecraft:display_name": { value: "Full Item" },
            "minecraft:durability": { damage_chance: { min: 10, max: 50 }, max_durability: 100 },
            "minecraft:durability_sensor": { durability_thresholds: [{ durability: 10, particle_type: "minecraft:basic_smoke_particle", sound_event: "break" }] },
            "minecraft:dyeable": { default_color: "#175882" },
            "minecraft:enchantable": { slot: "sword", value: 10 },
            "minecraft:entity_placer": { entity: "minecraft:pig", dispense_on: ["minecraft:dirt"], use_on: ["minecraft:grass_block"] },
            "minecraft:food": { can_always_eat: true, nutrition: 4, saturation_modifier: 0.6, using_converts_to: "minecraft:bowl" },
            "minecraft:fuel": { duration: 10 },
            "minecraft:glint": true,
            "minecraft:hand_equipped": true,
            "minecraft:hover_text_color": "gold",
            "minecraft:icon": { textures: { default: "$NAMESPACE:full_item" } },
            "minecraft:interact_button": "Use",
            "minecraft:liquid_clipped": false,
            "minecraft:max_stack_size": 1,
            "minecraft:projectile": { minimum_critical_power: 1.25, projectile_entity: "minecraft:arrow" },
            "minecraft:rarity": "rare",
            "minecraft:record": { comparator_signal: 1, duration: 120, sound_event: "record.13" },
            "minecraft:repairable": { repair_items: [{ items: ["minecraft:iron_ingot"], repair_amount: "q.max_durability * 0.25" }] },
            "minecraft:shooter": {
                ammunition: [{ item: "minecraft:arrow", use_offhand: true, search_inventory: true, use_in_creative: true }],
                max_draw_duration: 1,
                scale_power_by_draw_duration: true,
                charge_on_draw: false,
            },
            "minecraft:should_despawn": true,
            "minecraft:stacked_by_data": true,
            "minecraft:storage_item": { max_slots: 64, allow_nested_storage_items: true, banned_items: ["minecraft:shulker_box"] },
            "minecraft:storage_weight_limit": { max_weight_limit: 64 },
            "minecraft:storage_weight_modifier": { weight_in_storage_item: 4 },
            "minecraft:tags": { tags: ["minecraft:is_sword"] },
            "minecraft:throwable": {
                do_swing_animation: true,
                launch_power_scale: 1,
                max_draw_duration: 1,
                max_launch_power: 1,
                min_draw_duration: 0,
                scale_power_by_draw_duration: true,
            },
            "minecraft:use_animation": "eat",
            "minecraft:use_modifiers": { movement_modifier: 0.35, use_duration: 1.6 },
            "minecraft:wearable": { slot: "slot.armor.head", protection: 2, hides_player_location: false },
        },
    },
}, "types");

new netherite.MinecraftServerItem({ "minecraft:item": { description: { identifier: "$NAMESPACE:loose_item" } } }, "types");

const cooldown: netherite.ServerItemCooldown = { category: "x", duration: 1 };
const components: netherite.ServerItemComponents = { "minecraft:cooldown": cooldown, "minecraft:icon": "simple_icon" };
new netherite.MinecraftServerItem({ "minecraft:item": { description: { identifier: "component_item" }, components } }, "types");

netherite.MinecraftServerItem.dummy("dummy", 16, 2, "types");
netherite.MinecraftServerItem.attachable("attach", 1, 1);
netherite.MinecraftServerItem.armor("helmet", "slot.armor.head", 3);

// Forms the hand-written types allowed that the item format doesn't.
// @ts-expect-error Outdated: icon textures go under `textures`, e.g. `{ textures: { default: "name" } }`.
const _oldIcon: netherite.ServerItemComponents = { "minecraft:icon": { default: "name" } };
// @ts-expect-error Outdated: `max_weight_limit` moved to `minecraft:storage_weight_limit`.
const _oldStorage: netherite.ServerItemComponents = { "minecraft:storage_item": { max_slots: 64, max_weight_limit: 64 } };
// @ts-expect-error Outdated: unknown component properties are no longer accepted.
const _unknownProperty: netherite.ServerItemComponents = { "minecraft:fuel": { duration: 10, burn_rate: 2 } };
