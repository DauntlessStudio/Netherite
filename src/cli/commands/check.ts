import { Command, type CommandData } from "../command.ts";
import { Checker, SCRIPT_ENTRY } from "../../core/classes/ci/checker.ts";
import { Logger } from "../../core/utils/index.ts";

interface CheckCommandData extends CommandData {
    options: {
        check?: boolean;
        lint?: boolean;
    }
}

export default new Command<CheckCommandData>({
    name: "check",
    usage: {
        description: `Type-checks ${SCRIPT_ENTRY} with deno check and lints the project's scripts with deno lint`,
        usage: "[--no-check --no-lint]",
        flags: {
            check: {
                type: "boolean",
                description: "Run deno check. Use --no-check to skip it",
                optional: true,
            },
            lint: {
                type: "boolean",
                description: "Run deno lint. Use --no-lint to skip it",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["check", "lint"],
        negatable: ["check", "lint"],
        default: { check: true, lint: true },
    },
    validateArgs(_args) {
        return typeof _args.options.check === "boolean" && typeof _args.options.lint === "boolean";
    },
    async action(_args) {
        const results = await Checker.run({ check: _args.options.check, lint: _args.options.lint });

        for (const result of results) {
            const label = `deno ${result.name}`;

            if (result.status === "skipped") {
                Logger.warn(`${label} skipped: ${result.output}`);
                continue;
            }

            if (result.status === "failed") {
                Logger.error(`${label} failed`);
                if (result.output) Logger.log(result.output);
            } else {
                Logger.log(Logger.Colors.green(`${label} passed`));
            }
        }

        Checker.summarize(results);
        Deno.exit(results.some((result) => result.status === "failed") ? 1 : 0);
    },
}).register();
