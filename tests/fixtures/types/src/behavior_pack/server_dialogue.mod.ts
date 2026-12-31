import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftServerDialogue({
    "minecraft:npc_dialogue": {
        scenes: [{
            scene_tag: "$NAMESPACE_greeting",
            npc_name: { rawtext: [{ translate: "npc.$NAMESPACE.name" }] },
            text: "Welcome!",
            on_open_commands: ["/say open"],
            on_close_commands: ["/say close"],
            buttons: [{ name: "Start", commands: ["/scriptevent $NAMESPACE:start"] }],
        }],
    },
}, "guide", "types");
