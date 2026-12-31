import * as netherite from "@coldiron/netherite/api";

new netherite.MinecraftGenericJSON("BP/cameras/presets/orbit.json", {
    format_version: "1.21.90",
    "minecraft:camera_preset": { identifier: "$NAMESPACE:orbit", note: "IDENTIFIER", pos_y: "__FLOAT__2.0" },
}).modify({ "minecraft:camera_preset": { inherit_from: "minecraft:free" } });

new netherite.MinecraftGenericJSON("RP/ui/list.json", ["a"]).modify(["b"]);

new netherite.MinecraftGenericJSON<{ values: string[] }>("BP/functions/tick.json", { values: ["$PATH/setup"] });

new netherite.MinecraftGenericText("BP/functions/$PATH/setup.mcfunction", "tag @a add $NAMESPACE_ready");
new netherite.MinecraftGenericText("BP/functions/$NAMESPACE/other.mcfunction", "say other");

// @ts-expect-error not in a pack
const _outside: netherite.GenericPath = "../x.json";
// @ts-expect-error contents don't match the given type
const _typed = () => new netherite.MinecraftGenericJSON<{ values: string[] }>("BP/functions/tick.json", { values: [1] });
