import * as netherite from "@coldiron/netherite/api";

const geometry: netherite.BlockGeometry = {
    identifier: "geometry.$NAMESPACE.full_block",
    culling: "$NAMESPACE:culling.full_block",
    bone_visibility: { top: true, side: "q.block_state('$NAMESPACE:open')" },
    uv_lock: true,
};
const materials: netherite.BlockMaterialInstances = {
    "*": { texture: "$NAMESPACE_block", render_method: "alpha_test", ambient_occlusion: true, face_dimming: true, isotropic: false },
    up: { texture: "$NAMESPACE_block_top", tint_method: "grass" },
};

const block = new netherite.MinecraftServerBlock({
    format_version: "1.21.90",
    "minecraft:block": {
        description: {
            identifier: "full_block",
            menu_category: { category: "construction", group: "minecraft:itemGroup.name.planks", is_hidden_in_commands: false },
            states: {
                "$NAMESPACE:open": [false, true],
                "$NAMESPACE:color": ["red", "blue"],
                "$NAMESPACE:stage": [0, 1, 2],
                "$NAMESPACE:age": { values: { min: 0, max: 5 } },
            },
            traits: {
                "minecraft:placement_direction": { enabled_states: ["minecraft:cardinal_direction"], y_rotation_offset: 180 },
                "minecraft:placement_position": { enabled_states: ["minecraft:block_face", "minecraft:vertical_half"] },
            },
        },
        components: {
            "minecraft:collision_box": { origin: [-8, 0, -8], size: [16, 16, 16] },
            "minecraft:crafting_table": { table_name: "Workbench", crafting_tags: ["crafting_table"] },
            "minecraft:destructible_by_explosion": { explosion_resistance: 3 },
            "minecraft:destructible_by_mining": { seconds_to_destroy: 1 },
            "minecraft:destruction_particles": { particle_count: 100, texture: "$NAMESPACE_block", tint_method: "grass" },
            "minecraft:display_name": "tile.$NAMESPACE:full_block.name",
            "minecraft:embedded_visual": { geometry, material_instances: materials },
            "minecraft:entity_fall_on": { min_fall_distance: 1 },
            "minecraft:flammable": { catch_chance_modifier: 5, destroy_chance_modifier: 20 },
            "minecraft:flower_pottable": {},
            "minecraft:friction": 0.4,
            "minecraft:geometry": geometry,
            "minecraft:item_visual": { geometry: "minecraft:geometry.full_block", material_instances: materials },
            "minecraft:light_dampening": 15,
            "minecraft:light_emission": 4,
            "minecraft:liquid_detection": {
                detection_rules: [{ liquid_type: "water", can_contain_liquid: true, on_liquid_touches: "no_reaction", stops_liquid_flowing_from_direction: ["up"] }],
            },
            "minecraft:loot": "loot_tables/blocks/full_block.json",
            "minecraft:map_color": "#ffffff",
            "minecraft:material_instances": materials,
            "minecraft:movable": { movement_type: "push_pull", sticky: "same" },
            "minecraft:placement_filter": {
                conditions: [{ allowed_faces: ["up", "side"], block_filter: ["minecraft:dirt", { tags: "q.any_tag('stone')" }] }],
            },
            "minecraft:precipitation_interactions": { precipitation_behavior: "obstruct_rain" },
            "minecraft:random_offset": { x: { steps: 16, range: { min: -4, max: 4 } }, y: {}, z: { steps: 16, range: { min: -4, max: 4 } } },
            "minecraft:redstone_conductivity": { redstone_conductor: true, allows_wire_to_step_down: true },
            "minecraft:redstone_producer": { power: 15, strongly_powered_face: "up", connected_faces: ["north", "south"], transform_relative: true },
            "minecraft:replaceable": {},
            "minecraft:selection_box": true,
            "minecraft:tick": { interval_range: [10, 20], looping: true },
            "minecraft:transformation": { rotation: [0, 90, 0], rotation_pivot: [0, 0, 0], scale: [1, 1, 1], scale_pivot: [0, 0, 0], translation: [0, 0, 0] },
        },
        permutations: [{ condition: "q.block_state('$NAMESPACE:open')", components: { "minecraft:light_emission": 15 } }],
    },
}, "types");
block.createItem();

new netherite.MinecraftServerBlock({ "minecraft:block": { description: { identifier: "loose_block" } } }, "types");
netherite.MinecraftServerBlock.dummy("dummy", "types");
