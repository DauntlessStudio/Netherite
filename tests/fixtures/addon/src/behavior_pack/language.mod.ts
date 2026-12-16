import * as netherite from "@coldiron/netherite/api";

// The project's en_US.lang also defines the first two, the second with the resolved namespace: its entries should win.
new netherite.MinecraftClientLanguage({
    "pack.description": "From mod",
    "item.$NAMESPACE:static_item": "From mod",
    "item.$NAMESPACE:mod_item": "Mod Item",
});

// The project's sound_definitions.json defines the same sound.
new netherite.MinecraftClientSoundDefinitions()
    .addDefinition("$NAMESPACE.shared", { category: "ui", sounds: ["sounds/from_mod"] });
