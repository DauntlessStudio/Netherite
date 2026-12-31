import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftClientParticle({
    particle_effect: {
        description: {
            identifier: "sparkle",
            basic_render_parameters: { material: "particles_alpha", texture: "textures/particle/particles" },
        },
        components: {
            "minecraft:emitter_rate_instant": { num_particles: 10 },
            "minecraft:emitter_lifetime_once": { active_time: 1 },
        },
    },
}, "effects");

new netherite.MinecraftClientMaterial()
    .addMaterial("fixture_glow", { "+defines": ["USE_EMISSIVE"] }, "entity_alphatest")
    // A different key from the project's "shared_material", for the same material: the project's should replace it.
    .addMaterial("shared_material", { "+defines": ["FANCY"] }, "entity_alphatest")
    // Written with a keyword here and the resolved namespace in the project file: still the same material.
    .addMaterial("$NAMESPACE_keyword_material", { "+defines": ["FANCY"] }, "entity_alphatest");

new netherite.MinecraftServerCraftingItemCatalog()
    .addItems("equipment", ["$NAMESPACE:mod_item", "$NAMESPACE:static_item"], { name: "$NAMESPACE:itemGroup.name.tools", icon: "$NAMESPACE:mod_item" })
    .addItems("nature", ["$NAMESPACE:mod_plant"]);

new netherite.MinecraftClientFlipbookTextures([
    { flipbook_texture: "textures/blocks/mod_lamp", atlas_tile: "$NAMESPACE_lamp" },
    // The project's flipbook_textures.json animates the same tile, with the namespace already resolved.
    { flipbook_texture: "textures/blocks/from_mod", atlas_tile: "$NAMESPACE_shared" },
]);
