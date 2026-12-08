import { Command, type CommandData } from "../command.ts";
import { Config } from "../../core/classes/index.ts";
import { Logger } from "../../core/utils/index.ts";
import { setupTests } from "../utils/tests.ts";
import { acceptEulaForProject, EULA_HINT } from "../utils/eula.ts";

interface SetupTestsCommandData extends CommandData {
    options: {
        force?: boolean;
        "accept-eula"?: boolean;
    }
}

export default new Command<SetupTestsCommandData>({
    name: "setup-tests",
    usage: {
        description: "Adds a GameTest suite in src/behavior_pack/scripts/tests, the @minecraft/server-gametest dependency and the import that loads the suite in beta builds. netherite ci and netherite init --ci do this too",
        usage: "[--force --accept-eula]",
        flags: {
            force: {
                type: "boolean",
                description: "Overwrite test files that already exist",
                optional: true,
            },
            "accept-eula": {
                type: "boolean",
                description: "Agree to the Minecraft EULA (https://www.minecraft.net/eula) for this project's test runs, without asking. Sets tests.accept_eula in netherite.config.ts",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["force", "accept-eula"],
    },
    validateArgs(_args) {
        return Object.values(_args.options).every((value) => typeof value === "boolean");
    },
    async action(_args) {
        await Config.ingestConfig();

        if (Config.Options.type === "skin-pack") {
            Logger.error("Skin packs have no scripts to test.");
            Deno.exit(1);
        }

        try {
            await setupTests({ force: _args.options.force === true });
        } catch (error) {
            Logger.error(error instanceof Error ? error.message : String(error));
            Deno.exit(1);
        }

        const accepted = acceptEulaForProject({ flag: _args.options["accept-eula"], ask: true });
        Logger.log(Logger.Colors.green("GameTests are set up. See src/behavior_pack/scripts/tests/README.md, and run them with netherite test."));
        if (!accepted) Logger.log(`Running them needs your agreement to the Minecraft EULA. ${EULA_HINT}`);
    },
}).register();
