import * as netherite from "@coldiron/netherite/api";

// Development-only content: written by `netherite build`, left out of `netherite export`.
if (netherite.Context.options.environment === "development") {
    new netherite.MinecraftServerItem({
        format_version: "$FORMATVERSION",
        "minecraft:item": {
            description: { identifier: "dev_mod_item" },
            components: {},
        },
    });
}
