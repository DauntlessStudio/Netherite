import { Command, type CommandData } from "../command.ts";
import { Config } from "../../core/classes/index.ts";
import { Logger } from "../../core/utils/index.ts";
import { writeWorkflows } from "../utils/ci.ts";
import type { CiJob } from "../../templates/ci/workflows.ts";

interface CiCommandData extends CommandData {
    options: {
        scripts?: boolean;
        validate?: boolean;
        gametest?: boolean;
        all?: boolean;
        force?: boolean;
    }
}

export default new Command<CiCommandData>({
    name: "ci",
    usage: {
        description: "Adds GitHub Actions workflows that check the project's scripts, validate it with Minecraft Creator Tools and run its GameTests. Without a job flag, all three are added",
        usage: "[--scripts --validate --gametest --force]",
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
        },
    },
    parse: {
        boolean: ["scripts", "validate", "gametest", "all", "force"],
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
            Logger.log("");
            Logger.log("GameTests need a test suite (netherite setup-tests), and the repository variable MINECRAFT_EULA_ACCEPTED=true");
            Logger.log("to agree to the Minecraft EULA (https://www.minecraft.net/eula). Add the run-gametests label to a pull request to run them.");
        }
    },
}).register();
