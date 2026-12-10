import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientSounds({
    block_sounds: { stone: { volume: 1, pitch: [0.8, 1], events: { step: { sound: "step.stone", volume: 0.3 }, break: "dig.stone" } } },
    entity_sounds: { entities: { "$NAMESPACE:custom": { volume: 1, events: { ambient: "mob.custom.say" } } } },
    individual_event_sounds: { events: { "ambient.custom": { sound: "ambient.custom", volume: 0.5 } } },
    individual_named_sounds: { sounds: { "ambient.custom.loop": { sound: "ambient.custom.loop", pitch: [0.9, 1.1] } } },
    interactive_sounds: {},
})
    .addEntitySounds("$NAMESPACE:ghost", { pitch: [0.8, 1.2], events: { ambient: "mob.ghost.say", hurt: { sound: "mob.ghost.hurt", volume: 0.8 } } })
    .addBlockSounds("$NAMESPACE_crystal", { volume: 1, events: { break: "dig.crystal" } })
    .addEventSound("ambient.ghost", { sound: "ambient.ghost", volume: 0.5 })
    .addNamedSound("ghost.wail", "mob.ghost.say");

// Changed with the move to generated types: `individual_event_sounds` holds an `events` map, not named sound sets.
// @ts-expect-error individual_event_sounds entries are under `events`
new netherite.MinecraftClientSounds({ individual_event_sounds: { custom: { events: { ambient: "mob.custom.say" } } } });

new netherite.MinecraftClientSoundDefinitions({
    format_version: "1.20.20",
    sound_definitions: {
        "mob.custom.say": {
            category: "hostile",
            max_distance: null,
            min_distance: 2,
            sounds: ["sounds/mob/custom/say1", { name: "sounds/mob/custom/say2", volume: 0.8, pitch: 1.1 }],
        },
    },
}).addDefinition("mob.ghost.say", { category: "hostile", sounds: ["sounds/mob/ghost/say1", { name: "sounds/mob/ghost/say2", stream: true }] });

// Outdated properties the hand-written types allowed. `load_on_low_memory` doesn't appear in vanilla, and
// `__use_legacy_max_distance` is always the string "true" or "false".
// @ts-expect-error load_on_low_memory is not a sound property
new netherite.MinecraftClientSoundDefinitions().addDefinition("a", { sounds: [{ name: "a", load_on_low_memory: true }] });
// @ts-expect-error __use_legacy_max_distance is "true" or "false"
new netherite.MinecraftClientSoundDefinitions().addDefinition("b", { __use_legacy_max_distance: true, sounds: [] });
