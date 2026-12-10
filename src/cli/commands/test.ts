import { Command, type CommandData } from "../command.ts";
import { Tester } from "../../core/classes/ci/gametest/tester.ts";
import { Logger } from "../../core/utils/index.ts";
import { runCached } from "../utils/jsr.ts";
import { acceptEulaForProject } from "../utils/eula.ts";

interface TestCommandData extends CommandData {
    options: {
        "accept-eula"?: boolean;
        tag?: string;
        verbose?: boolean;
        local?: boolean;
    }
}

export default new Command<TestCommandData>({
    name: "test",
    usage: {
        description: "Builds the project with $BETA on and runs its GameTests on Minecraft Bedrock Dedicated Server. Exits 0 when they pass, 1 when they fail and 2 when they could not run",
        usage: "[--accept-eula --tag <tag[,tag]> --verbose]",
        flags: {
            "accept-eula": {
                type: "boolean",
                description: "Agree to the Minecraft EULA (https://www.minecraft.net/eula) for this run, which running the server requires. Without it, tests.accept_eula in netherite.config.ts or MINECRAFT_EULA_ACCEPTED=true agree, or the command asks in a terminal",
                optional: true,
            },
            tag: {
                type: "string",
                description: "Comma-separated GameTest tags to run instead of tests.tags from netherite.config.ts",
                optional: true,
            },
            verbose: {
                type: "boolean",
                description: "Print the server console",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["accept-eula", "verbose", "local"],
        string: ["tag"],
        alias: {
            tag: "t",
            verbose: "v",
        },
    },
    validateArgs(_args) {
        return _args.options.tag === undefined || (typeof _args.options.tag === "string" && _args.options.tag.length > 0);
    },
    async action(_args) {
        // Like build, run the version of Netherite the project depends on.
        if (!_args.options.local) {
            await runCached([...Deno.args, "--local"]);
            return;
        }

        try {
            const result = await Tester.run({
                acceptEula: _args.options["accept-eula"],
                onEulaRequired: () => acceptEulaForProject({ ask: true }),
                tags: _args.options.tag?.split(",").map((tag) => tag.trim()).filter(Boolean),
                verbose: _args.options.verbose,
            });

            Tester.print(result);
            Tester.report(result);
            Deno.exit({ passed: 0, failed: 1, error: 2 }[result.status]);
        } catch (error) {
            Logger.error(error instanceof Error ? error.message : String(error));
            Deno.exit(2);
        }
    },
}).register();
