/**
 * Compile-time checks for API types that have no `Minecraft*` class (merged files such as `sounds.json`). Classes are
 * covered by the `*.mod.ts` files in `tests/fixtures/types`, which `tests/integration/types.test.ts` type-checks and
 * builds. `@ts-expect-error` lines fail type-checking if the error they expect ever disappears.
 */
import { assertEquals } from "@std/assert";
import type { ClientSoundDefinitions, ClientSounds, Skins } from "../../src/api/types/index.ts";

const sounds = {
    block_sounds: { stone: { volume: 1, pitch: [0.8, 1], events: { step: { sound: "step.stone", volume: 0.3 }, break: "dig.stone" } } },
    entity_sounds: { entities: { "$NAMESPACE:custom": { volume: 1, events: { ambient: "mob.custom.say" } } } },
    individual_event_sounds: { events: { "ambient.custom": { sound: "ambient.custom", volume: 0.5 } } },
    individual_named_sounds: { sounds: { "ambient.custom.loop": { sound: "ambient.custom.loop", pitch: [0.9, 1.1] } } },
    interactive_sounds: {},
} satisfies ClientSounds;

// Changed with the move to generated types: `individual_event_sounds` holds an `events` map, not named sound sets.
// @ts-expect-error individual_event_sounds entries are under `events`
const oldEventSounds: ClientSounds = { individual_event_sounds: { custom: { events: { ambient: "mob.custom.say" } } } };

const soundDefinitions = {
    format_version: "1.20.20",
    sound_definitions: {
        "mob.custom.say": {
            category: "hostile",
            max_distance: null,
            min_distance: 2,
            sounds: ["sounds/mob/custom/say1", { name: "sounds/mob/custom/say2", volume: 0.8, pitch: 1.1 }],
        },
    },
} satisfies ClientSoundDefinitions;

// Outdated properties the hand-written types allowed. `load_on_low_memory` doesn't appear in vanilla, and
// `__use_legacy_max_distance` is always the string "true" or "false".
// @ts-expect-error load_on_low_memory is not a sound property
const lowMemory: ClientSoundDefinitions = { sound_definitions: { a: { sounds: [{ name: "a", load_on_low_memory: true }] } } };
// @ts-expect-error __use_legacy_max_distance is "true" or "false"
const legacyDistance: ClientSoundDefinitions = { sound_definitions: { a: { __use_legacy_max_distance: true, sounds: [] } } };

const skins = {
    serialize_name: "studio",
    localization_name: "studio",
    skins: [{ localization_name: "skin1", geometry: "geometry.humanoid.custom", texture: "skin1.png", type: "free" }],
} satisfies Skins;

Deno.test("composite file types accept real files", () => {
    assertEquals([sounds, soundDefinitions, skins, oldEventSounds, lowMemory, legacyDistance].length, 6);
});
