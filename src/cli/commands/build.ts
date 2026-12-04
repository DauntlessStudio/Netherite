import * as path from "@std/path";
import { Command, type CommandData } from "../command.ts";
import { Project } from "../../core/classes/project.ts";
import { abortOnKeypress, Logger } from "../../core/utils/index.ts";
import { runCached } from "../utils/jsr.ts";
import { Config, Script } from "../../core/core.ts";

interface BuildCommandData extends CommandData {
    options: {
        watch?: boolean;
        silent?: boolean;
        verbose?: boolean;
        all?: string;
        local?: string;
        obfuscate?: boolean;
        beta?: boolean;
    }
}

export default new Command<BuildCommandData>({
    name: "build",
    usage: {
        description: "Builds the project",
        usage: "[--watch --silent --verbose --obfuscate --beta --all <directory>]",
        flags: {
            "watch": {
                type: "boolean",
                description: "Watch for changes",
                optional: true,
            },
            "silent": {
                type: "boolean",
                description: "Do not send feedback to the console",
                optional: true,
            },
            "verbose": {
                type: "boolean",
                description: "Increase logging verbosity",
                optional: true,
            },
            "obfuscate": {
                type: "boolean",
                description: "Minifies and fragments output code",
                optional: true,
            },
            "beta": {
                type: "boolean",
                description: "Include -beta @minecraft/* script modules from deno.json in the manifest. Without it they are skipped with a warning",
                optional: true,
            },
            "all": {
                type: "string",
                description: "Build all projects in the specified directory",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["watch", "silent", "local", "verbose", "obfuscate", "beta"],
        string: ["all"],
        alias: {
            watch: "w",
            silent: "s",
            verbose: "v",
            obfuscate: "o",
            all: "a",
        }
    },
    validateArgs(_args) {
        const watchValid = _args.options.watch === undefined || typeof _args.options.watch === "boolean";
        const silentValid = _args.options.silent === undefined || typeof _args.options.silent === "boolean";
        const allValid = _args.options.all === undefined || typeof _args.options.all === "string";
        const localValid = _args.options.local === undefined || typeof _args.options.local === "boolean";
        const verboseValid = _args.options.verbose === undefined || typeof _args.options.verbose === "boolean";
        const obfuscateValid = _args.options.obfuscate === undefined || typeof _args.options.obfuscate === "boolean";
        const betaValid = _args.options.beta === undefined || typeof _args.options.beta === "boolean";
        return watchValid && silentValid && allValid && localValid && verboseValid && obfuscateValid && betaValid;
    },
    async action(_args) {
        // The build command delegates to the installed version of Netherite, passing the hidden --local flag.
        if (!_args.options.local) {
            await runCached([...Deno.args, "--local"]);
            return;
        }

        if (!_args.options.all) {
            Script.minify = _args.options.obfuscate ?? false;
            Config.Beta = _args.options.beta ?? false;

            if (_args.options.verbose) {
                Logger.Verbose = true;
                Logger.log(`Verbose Loggings Enabled`, true);
            };

            await Project.build({environment: "development", ..._args.options});
            if (_args.options.watch) await abortOnKeypress([]);
        } else {
            const args = ["build"];
            if (_args.options.watch) args.push("--watch");
            if (_args.options.silent) args.push("--silent");
            if (_args.options.beta) args.push("--beta");

            const abortCallbacks: (() => void)[] = [];

            try {
                for (const dir of Deno.readDirSync(_args.options.all)) {
                    if (dir.isDirectory) {
                        const subpath = path.join(_args.options.all, dir.name);
                        try {
                            Deno.statSync(path.join(subpath, "netherite.config.ts"));
                        } catch (_error) {
                            continue;
                        }

                        const command = new Deno.Command("netherite", {
                            args,
                            cwd: subpath,
                            stderr: "inherit",
                            stdout: "inherit",
                        });

                        if (!_args.options.watch) {
                            await command.output();
                        } else {
                            const task = command.spawn();
                            task.output();
                            abortCallbacks.push(() => task.kill());
                        }
                    }
                }
            } catch (_error) {
                Logger.error(`The directory ${_args.options.all} does not exist`);
                Deno.exit(1);
            }

            if (abortCallbacks.length) {
                abortOnKeypress(abortCallbacks);
            }
        }
    },
}).register();