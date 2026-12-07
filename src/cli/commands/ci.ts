import { Command, type CommandData } from "../command.ts";
import { Config } from "../../core/classes/index.ts";
import { Logger } from "../../core/utils/index.ts";
import { writeWorkflows } from "../utils/ci.ts";
import { setupTests } from "../utils/tests.ts";
import { acceptEulaForProject, EULA_HINT } from "../utils/eula.ts";
import type { CiJob } from "../../templates/ci/workflows.ts";

interface CiCommandData extends CommandData {
    options: {
        scripts?: boolean;
        validate?: boolean;
        gametest?: boolean;
        all?: boolean;
        force?: boolean;
        "accept-eula"?: boolean;
    }
}

export default new Command<CiCommandData>({
    name: "ci",
    usage: {
        description: "Adds GitHub Actions workflows that check the project's scripts, validate it with Minecraft Creator Tools and run its GameTests. Without a job flag, all three are added. The GameTest job also adds the test suite, like netherite setup-tests",
        usage: "[--scripts --validate --gametest --force --accept-eula]",
        flags: {
            scripts: {
                type: "boolean",
                description: "deno check and deno lint of the scripts, on pull requests",
                optional: true,
            },
            validate: {
                type: "boolean",
                description: "Creator Tools validation, on pull requests",
                optional: true,
            },
            gametest: {
                type: "boolean",
                description: "GameTests on Bedrock Dedicated Server, by hand, with the run-gametests label or on release branches",
                optional: true,
            },
            force: {
                type: "boolean",
                description: "Overwrite workflow files that already exist",
                optional: true,
            },
            "accept-eula": {
                type: "boolean",
                description: "With the GameTest workflow, agree to the Minecraft EULA (https://www.minecraft.net/eula) for this project's test runs, including CI, without asking. Sets tests.accept_eula in netherite.config.ts",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["scripts", "validate", "gametest", "all", "force", "accept-eula"],
    },
    validateArgs(_args) {
        return Object.values(_args.options).every((value) => typeof value === "boolean");
    },
    async action(_args) {
        await Config.ingestConfig();

        const requested = (["scripts", "validate", "gametest"] as CiJob[]).filter((job) => _args.options[job]);
        const jobs: CiJob[] = requested.length && !_args.options.all ? requested : ["scripts", "validate", "gametest"];

        const result = await writeWorkflows(jobs, _args.options.force === true);

        if (!result.written.length && !result.skipped.length) {
            Logger.warn("No workflows apply to this project.");
            return;
        }

        if (jobs.includes("gametest") && Config.Options.type !== "skin-pack") {
            try {
                // Never replace tests the user wrote: --force only applies to the workflows.
                await setupTests();
            } catch (error) {
                Logger.error(`The GameTest suite was not added: ${error instanceof Error ? error.message : error} Run netherite setup-tests to try again.`);
                Deno.exit(1);
            }

            const accepted = acceptEulaForProject({ flag: _args.options["accept-eula"], ask: true });

            Logger.log("");
            if (!accepted) Logger.log(`GameTests need your agreement to the Minecraft EULA before they run. ${EULA_HINT}`);
            Logger.log(`Add the run-gametests label to a pull request to run them.`);
        }
    },
}).register();
