import { Command, type CommandData } from "../command.ts";
import { Config, Validator } from "../../core/classes/index.ts";
import { Logger } from "../../core/utils/index.ts";
import { runCached } from "../utils/jsr.ts";

interface ValidateCommandData extends CommandData {
    options: {
        profile?: string;
        verbose?: boolean;
        beta?: boolean;
        local?: boolean;
    }
}

export default new Command<ValidateCommandData>({
    name: "validate",
    usage: {
        description: "Builds the project and validates it with Minecraft Creator Tools. Results can be ignored with the validate option in netherite.config.ts",
        usage: "[--profile <name[,name]> --verbose --beta]",
        flags: {
            profile: {
                type: "string",
                description: "Also apply the ignore rules of these comma-separated profiles from validate.profiles",
                optional: true,
            },
            verbose: {
                type: "boolean",
                description: "Show recommendations and info results",
                optional: true,
            },
            beta: {
                type: "boolean",
                description: "Build with -beta script modules, like build --beta",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["verbose", "beta", "local"],
        string: ["profile"],
        alias: {
            profile: "p",
            verbose: "v",
        },
    },
    validateArgs(_args) {
        return _args.options.profile === undefined || (typeof _args.options.profile === "string" && _args.options.profile.length > 0);
    },
    async action(_args) {
        // Like build, run the version of Netherite the project depends on.
        if (!_args.options.local) {
            await runCached([...Deno.args, "--local"]);
            return;
        }

        const result = await Validator.validate({
            profiles: _args.options.profile?.split(",").map((profile) => profile.trim()).filter(Boolean),
            beta: _args.options.beta,
        });

        if (!result.ran) {
            Logger.error(`Validation could not run: ${result.error}`);
            Deno.exit(2);
        }

        Validator.print(result, _args.options.verbose);
        Validator.report(result);

        if (result.success) {
            Logger.log(Logger.Colors.green("Project is valid."));
        } else {
            Logger.error(`Project is invalid: ${result.failing.length} issue(s) at or above ${Config.Options.validate?.fail_on ?? "error"} severity.`);
        }

        Deno.exit(result.success ? 0 : 1);
    },
}).register();
