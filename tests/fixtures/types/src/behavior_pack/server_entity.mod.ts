import * as netherite from "@coldiron/netherite/api";

const filters: netherite.ServerFilters = {
    all_of: [
        { test: "has_tag", subject: "self", value: "boss" },
        { test: "is_family", subject: "other", operator: "!=", value: "player" },
        { any_of: [{ test: "actor_health", value: 10, operator: "<" }, { test: "bool_property", domain: "$NAMESPACE:angry", operator: "==" }] },
    ],
};
const subject: netherite.ServerFilterSubject = "target";
const trigger: netherite.Trigger = { event: "$NAMESPACE:on_hit", target: "self", filters };
const damage: netherite.DamageType = "fall";
const effect: netherite.MobEffects = "speed";
const target: netherite.EntityType = { filters: { test: "is_family", subject: "other", value: "player" }, max_dist: 16, must_see: true };

new netherite.MinecraftServerEntity({
    format_version: "1.21.90",
    "minecraft:entity": {
        description: {
            identifier: "full_entity",
            is_spawnable: true,
            is_summonable: true,
            is_experimental: false,
            spawn_category: "monster",
            runtime_identifier: "minecraft:zombie",
            animations: { tick: "controller.animation.$NAMESPACE.full_entity.tick" },
            scripts: { animate: ["tick", { tick: "q.is_alive" }] },
            properties: {
                "$NAMESPACE:size": { type: "float", default: 1, range: [0.5, 2], client_sync: true },
                "$NAMESPACE:phase": { type: "int", default: 0, range: [0, 3] },
                "$NAMESPACE:mood": { type: "enum", default: "calm", values: ["calm", "angry"], client_sync: true },
                "$NAMESPACE:angry": { type: "bool", default: false },
            },
        },
        component_groups: {
            angry: {
                "minecraft:behavior.nearest_attackable_target": { priority: 1, entity_types: [target], must_see: true },
                "minecraft:angry": { duration: 25, broadcast_anger: true, broadcast_range: 20 },
            },
            despawn: { "minecraft:instant_despawn": {} },
        },
        components: {
            "minecraft:type_family": { family: ["monster", "$NAMESPACE:boss"] },
            "minecraft:health": { value: 40, max: 40 },
            "minecraft:collision_box": { width: 0.6, height: 1.9 },
            "minecraft:physics": { has_collision: true, has_gravity: true },
            "minecraft:movement": { value: 0.25 },
            "minecraft:movement.basic": { max_turn: 30 },
            "minecraft:navigation.walk": { can_path_over_water: true, avoid_damage_blocks: true },
            "minecraft:jump.static": {},
            "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
            "minecraft:behavior.follow_target_captain": { priority: 5, follow_distance: 8, within_radius: 4 },
            "minecraft:behavior.random_stroll": { priority: 6, speed_multiplier: 1 },
            "minecraft:behavior.look_at_player": { priority: 7, look_distance: 6, probability: 0.02 },
            "minecraft:behavior.ranged_attack": { priority: 2, attack_radius: 15, attack_interval_min: 1, attack_interval_max: 3, burst_shots: 1 },
            "minecraft:behavior.melee_attack": { priority: 3, speed_multiplier: 1.2, track_target: true },
            "minecraft:attack": { damage: 4, effect_name: effect, effect_duration: 5 },
            "minecraft:damage_sensor": { triggers: [{ cause: damage, deals_damage: "no" }, { cause: "entity_attack", on_damage: trigger }] },
            "minecraft:environment_sensor": { triggers: [{ filters: { test: "is_daytime", value: true }, event: "$NAMESPACE:day" }] },
            "minecraft:interact": { interactions: [{ on_interact: { filters: { test: "is_family", subject: "other", value: "player" }, event: "$NAMESPACE:poke", target: "self" }, interact_text: "action.interact.poke" }] },
            "minecraft:loot": { table: "loot_tables/entities/full_entity.json" },
            "minecraft:on_death": { event: "$NAMESPACE:died", target: subject },
            "minecraft:timer": { looping: true, time: [5, 10], time_down_event: { event: "$NAMESPACE:tick" } },
            "minecraft:scale": { value: 1.5 },
            "minecraft:equipment": { table: "loot_tables/equipment/full_entity.json" },
            "minecraft:rideable": { seat_count: 1, family_types: ["player"], seats: [{ position: [0, 1, 0] }] },
        },
        events: {
            "minecraft:entity_spawned": {
                randomize: [
                    { weight: 1, add: { component_groups: ["angry"] } },
                    { weight: 3, set_property: { "$NAMESPACE:mood": "calm" } },
                ],
            },
            "$NAMESPACE:on_hit": {
                sequence: [
                    { filters: { test: "has_tag", value: "boss" }, add: { component_groups: ["angry"] } },
                    { set_property: { "$NAMESPACE:angry": true, "$NAMESPACE:phase": "q.property('$NAMESPACE:phase') + 1" } },
                ],
            },
            "$NAMESPACE:despawn": { add: { component_groups: ["despawn"] }, remove: { component_groups: ["angry"] } },
            "$NAMESPACE:chain": { trigger: "$NAMESPACE:despawn" },
            "$NAMESPACE:command": { queue_command: { command: ["say hello", "say again"] } },
            "$NAMESPACE:targeted_command": { queue_command: { command: "say hello", target: "other" } },
            "$NAMESPACE:forget": { reset_target: {} },
        },
    },
}, "types");

new netherite.MinecraftServerEntity({ "minecraft:entity": { description: { identifier: "loose_entity" } } }, "types");
netherite.MinecraftServerEntity.dummy("dummy", "types");

// Named component types stay available.
const stroll: netherite.BehaviorRandomStroll = { priority: 1 };
const health: netherite.Health = { value: 10 };
const _named = [stroll, health];

// Properties the hand-written types listed that the format doesn't have (a sample; see the changelog).
// @ts-expect-error Outdated: `minecraft:dash` was replaced by `minecraft:dash_action`.
const _dash: netherite.Components = { "minecraft:dash": { cooldown_time: 1 } };
// @ts-expect-error Outdated: random_stroll has no `cooldown_time`.
const _stroll: netherite.Components = { "minecraft:behavior.random_stroll": { priority: 1, cooldown_time: 2 } };
// @ts-expect-error Outdated: unknown component properties are no longer accepted.
const _unknown: netherite.Components = { "minecraft:health": { value: 10, regen: 2 } };
