/**
 * Compile-time checks that real Bedrock files fit the generated types. A schema update that breaks these
 * fails `deno task test` at type-check time. The runtime assertions only keep the test runner honest.
 */
import { assertEquals, assertThrows } from "@std/assert";
import type * as Generated from "../../src/api/types/generated/index.ts";
import type { Manifest, ManifestV2 } from "../../src/api/types/manifest.ts";
import { Manifest as ManifestBuilder } from "../../src/core/classes/index.ts";

const behaviorManifest = {
    format_version: 2,
    header: {
        name: "pack.name",
        description: "pack.description",
        uuid: "00000000-0000-4000-8000-000000000001",
        version: [1, 0, 0],
        min_engine_version: [1, 21, 90],
    },
    modules: [
        { type: "data", uuid: "00000000-0000-4000-8000-000000000002", version: [1, 0, 0] },
        { type: "script", language: "javascript", uuid: "00000000-0000-4000-8000-000000000003", version: [1, 0, 0], entry: "scripts/main.js" },
    ],
    dependencies: [
        { uuid: "00000000-0000-4000-8000-000000000004", version: [1, 0, 0] },
        { module_name: "@minecraft/server", version: "2.0.0" },
        { module_name: "@minecraft/server-gametest", version: "1.0.0-beta" },
    ],
    capabilities: ["script_eval"],
} satisfies ManifestV2;

const craftingCatalog = {
    format_version: "1.21.60",
    "minecraft:crafting_items_catalog": {
        categories: [
            {
                category_name: "equipment",
                groups: [
                    {
                        group_identifier: { icon: "test:sword", name: "test:itemGroup.name.swords" },
                        items: ["test:sword", { name: "test:sword_variant:1" }],
                    },
                ],
            },
        ],
    },
} satisfies Generated.CraftingItemCatalog.CraftingItemCatalog;

const particle = {
    format_version: "1.10.0",
    particle_effect: {
        description: {
            identifier: "test:sparkle",
            basic_render_parameters: { material: "particles_alpha", texture: "textures/particle/particles" },
        },
        components: {
            "minecraft:emitter_rate_instant": { num_particles: 10 },
            "minecraft:emitter_lifetime_once": { active_time: 1 },
            "minecraft:emitter_shape_point": {},
            "minecraft:particle_lifetime_expression": { max_lifetime: "1 + variable.particle_random_1" },
            "minecraft:particle_appearance_billboard": {
                size: [0.1, 0.1],
                facing_camera_mode: "rotate_xyz",
                uv: { texture_width: 128, texture_height: 128, uv: [0, 0], uv_size: [8, 8] },
            },
        },
    },
} satisfies Generated.Particle.Particle;

const materials = {
    materials: {
        version: "1.0.0",
        "test_entity:entity_alphatest": {
            "+defines": ["ALPHA_TEST"],
        },
    },
} satisfies Generated.Materials.Materials;

// A manifest of any version is accepted by the public alias.
const anyManifest: Manifest = behaviorManifest;

Deno.test("generated types accept representative Bedrock files", () => {
    assertEquals(anyManifest.format_version, 2);
    assertEquals(craftingCatalog["minecraft:crafting_items_catalog"].categories.length, 1);
    assertEquals(particle.particle_effect.description.identifier, "test:sparkle");
    assertEquals(materials.materials.version, "1.0.0");
});

Deno.test("Manifest.engineVersion parses format versions into tuples", () => {
    assertEquals(ManifestBuilder.engineVersion("1.21.90"), [1, 21, 90]);
    assertEquals(ManifestBuilder.engineVersion("1.21.100"), [1, 21, 100]);
    // netherite init writes Mojang's four-part release version for "latest".
    assertEquals(ManifestBuilder.engineVersion("1.26.60.5"), [1, 26, 60]);
    assertThrows(() => ManifestBuilder.engineVersion("1.26.60.5.1"), Error, "Invalid format_version");
    assertThrows(() => ManifestBuilder.engineVersion("1.21"), Error, "Invalid format_version");
    assertThrows(() => ManifestBuilder.engineVersion("latest"), Error, "Invalid format_version");
});
