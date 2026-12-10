import { Project, type ProjectType, type ProjectOptions } from "../../core/classes/project.ts";
import { Config } from "../../core/core.ts";
import { Logger } from "../../core/utils/logger.ts";
import { isFormatVersion, toFormatVersion } from "../../core/utils/format_version.ts";
import { Command } from "../command.ts";
import type { CommandData } from "../command.ts";
import { addLabelsToRepo, getNewRepoOwner, publishToGitHub, type GitHubPublishData } from "../utils/github.ts";
import { installNetherite } from "../utils/install.ts";
import { writeWorkflows } from "../utils/ci.ts";
import { setupTests } from "../utils/tests.ts";
import { acceptEulaForProject, EULA_HINT } from "../utils/eula.ts";

interface InitCommandData extends CommandData {
    options: {
        name?: string;
        author?: string;
        namespace?: string;
        format_version?: string;
        type?: ProjectType;
        skinpack?: boolean;
        vibrant_visuals?: boolean;
        publish?: boolean;
        ci?: boolean;
        "accept-eula"?: boolean;
    }
}

new Command<InitCommandData>({
	name: "init",
	parse: {
		string: ["name", "author", "namespace", "format_version", "type"],
        boolean: ["skinpack", "vibrant_visuals", "ci", "accept-eula"],
        // --no-skinpack / --no-vibrant_visuals answer "no" without prompting.
        negatable: ["publish", "skinpack", "vibrant_visuals"],
        // Leave these undefined when omitted (instead of false) so the user is prompted.
        default: { skinpack: undefined, vibrant_visuals: undefined },
        alias: {
            n: "name",
            a: "author",
            ns: "namespace",
            f: "format_version",
            t: "type",
            sp: "skinpack",
            vv: "vibrant_visuals",
        },
	},
	usage: {
		description: "Initializes a new project",
		usage: "[options]",
		flags: {
			name: {
				type: "string",
				description: "The name of the project. With --author and --namespace, init runs without prompts and uses defaults for options not given. If any of the three is missing, init prompts for every option not given",
				optional: true,
			},
			author: {
				type: "string",
				description: "The author of the project. See --name",
				optional: true,
			},
			namespace: {
				type: "string",
				description: "The namespace of the project. See --name",
				optional: true,
			},
			format_version: {
				type: "string",
				description: "The format version of the project as <major>.<minor>.<patch>, or 'latest' for the latest version. Defaults to latest without prompts",
				optional: true,
			},
			type: {
				type: "string",
				description: "The type of the project (world, add-on, skin-pack). Defaults to add-on without prompts",
				optional: true,
			},
			skinpack: {
				type: "boolean",
				description: "When the type is a world, should a skin pack be included? Use --no-skinpack for no. Defaults to no without prompts",
				optional: true,
			},
			vibrant_visuals: {
				type: "boolean",
				description: "Should the project have PBR enabled for the Resource Pack? Use --no-vibrant_visuals for no. Defaults to yes without prompts",
				optional: true,
			},
            publish: {
                type: "boolean",
                description: "Publish to GitHub. When prompting, init asks unless --no-publish is used. Without prompts, init publishes only with --publish, to your own GitHub account with the project name as the repo name",
                optional: true,
            },
            ci: {
                type: "boolean",
                description: "Add the GitHub Actions workflows and the GameTest suite, like netherite ci",
                optional: true,
            },
            "accept-eula": {
                type: "boolean",
                description: "With --ci, agree to the Minecraft EULA (https://www.minecraft.net/eula) for the project's test runs, including CI. Sets tests.accept_eula in netherite.config.ts. When --name, --author and --namespace are given, init never asks",
                optional: true,
            }
		},
	},
	async action(_args) {
        // With --name, --author and --namespace init never waits for input, so agents and scripts can run it.
        const interactive = isInteractive(_args);
        if (interactive && !Deno.stdin.isTerminal()) {
            Logger.error("netherite init can't prompt without a terminal. Pass --name, --author and --namespace to run it without prompts.");
            Deno.exit(1);
        }
        if (interactive) await versionCheck();
        const projectOptions = await getProjectBuildData(_args, interactive);

		await Project.init(projectOptions);

        if (_args.options.ci) {
            await writeWorkflows(["scripts", "validate", "gametest"]);
            if (Config.Options.type !== "skin-pack") {
                try {
                    await setupTests();
                } catch (error) {
                    Logger.warn(`The GameTest suite was not added: ${error instanceof Error ? error.message : error} Run netherite setup-tests to try again.`);
                }

                if (!acceptEulaForProject({ flag: _args.options["accept-eula"], ask: interactive })) {
                    Logger.log(`GameTests need your agreement to the Minecraft EULA before they run. ${EULA_HINT}`);
                }
            }
        }

        // Interactive runs offer to publish unless --no-publish was used; non-interactive runs publish only with --publish.
        const publish = interactive ? _args.options.publish !== false : _args.options.publish === true;
        if (publish) {
            try {
                const url = await publishToGitHub(await getProjectPublishData(projectOptions, interactive));
                Logger.log(`Successfully published ${projectOptions.name} to ${url}`);
            } catch (error) {
                Logger.error(String(error));
                Deno.exit(1);
            }

            await addLabelsToRepo(interactive);
        }
	},
	validateArgs(_args) {
        const validName = _args.options.name === undefined || (typeof _args.options.name === "string" && _args.options.name.length > 0);
        const validAuthor = _args.options.author === undefined || (typeof _args.options.author === "string" && _args.options.author.length > 0);
        // TODO: Add regex for namespace validation
        const validNamespace = _args.options.namespace === undefined || (typeof _args.options.namespace === "string" && _args.options.namespace.length > 0);
        const validFormatVersion = _args.options.format_version === undefined || _args.options.format_version === "latest" || isFormatVersion(_args.options.format_version);
        if (!validFormatVersion) Logger.error(`Invalid --format_version "${_args.options.format_version}", expected <major>.<minor>.<patch> such as 1.21.90, or "latest"`);
        const validType = _args.options.type === undefined || (typeof _args.options.type === "string" && ["world", "add-on", "skin-pack"].includes(_args.options.type));
        const validSkinpack = _args.options.skinpack === undefined || (typeof _args.options.skinpack === "boolean");
        const validVibrantVisuals = _args.options.vibrant_visuals === undefined || (typeof _args.options.vibrant_visuals === "boolean");
        const validPublish = _args.options.publish === undefined || (typeof _args.options.publish === "boolean");
        const validCi = _args.options.ci === undefined || (typeof _args.options.ci === "boolean");
        const validEula = _args.options["accept-eula"] === undefined || (typeof _args.options["accept-eula"] === "boolean");

		return validName && validAuthor && validNamespace && validFormatVersion && validType && validSkinpack && validPublish && validVibrantVisuals && validCi && validEula;
	},
}).register();

/**
 * Whether init prompts. Without --name, --author or --namespace it asks for every option the flags left out;
 * with all three it never prompts and uses defaults for the rest.
 */
export function isInteractive(args: InitCommandData): boolean {
    const { name, author, namespace } = args.options;
    return !name || !author || !namespace;
}

async function versionCheck(): Promise<void> {
    const installed = Config.InstalledNetheriteVersion;
    // Only stable releases are offered as updates, so a beta install would be downgraded.
    if (installed.includes("beta")) return;

    try {
        const remote = await Config.LatestNetheriteVersion;

        if (installed !== remote) {
            const val = confirm(`Your global version of Netherite is ${installed}, latest is ${remote}. Do you want to update before creating this project?`);
            if (val) {
                await installNetherite();
                new Deno.Command("netherite", {
                    args: Deno.args,
                    stdin: "inherit",
                    stdout: "inherit",
                    stderr: "inherit",
                }).outputSync()

                Deno.exit(0);
            }
        }
    } catch (_error) {
        Logger.warn(String(_error));
        const val = confirm(`Netherite was not able to confirm if your global version ${Config.InstalledNetheriteVersion} is the latest version. Proceed anyway?`);
        if (!val) Deno.exit(0);
    }
}

async function getProjectBuildData(args: InitCommandData, interactive: boolean): Promise<ProjectOptions> {
    const buildOptions: Partial<ProjectOptions> = {
        uuid: crypto.randomUUID(),
        version: "1.0.0",
    };

    // Mojang publishes a four-part release version (1.26.60.5); a format_version keeps only the first three parts.
    const latestVersion: string = toFormatVersion((await ((await fetch("https://raw.githubusercontent.com/Mojang/bedrock-samples/refs/heads/main/version.json")).json())).latest.version);

    if (args.options.name) {
        buildOptions.name = args.options.name;
    } else {
        const val = prompt("Please enter the name of the project:");
        if (val === null || val === "") Deno.exit(1);

        buildOptions.name = val;
    }

    if (args.options.author) {
        buildOptions.author = args.options.author;
    } else {
        const val = prompt("Please enter the author of the project:");
        if (val === null || val === "") Deno.exit(1);

        buildOptions.author = val;
    }

    if (args.options.namespace) {
        buildOptions.namespace = args.options.namespace;
    } else {
        const val = prompt("Please enter the namespace of the project:");
        if (val === null || val === "") Deno.exit(1);

        buildOptions.namespace = val;
    }

    if (args.options.format_version) {
        if (args.options.format_version === "latest") {
            args.options.format_version = latestVersion;
        }

        buildOptions.format_version = args.options.format_version;
    } else if (!interactive) {
        buildOptions.format_version = latestVersion;
    } else {
        let val: string | null;
        do {
            val = prompt(`Please enter the format version of the project [default: ${latestVersion}]:`);
            if (val === null || val.trim() === "") val = latestVersion;
            val = val.trim();
            if (!isFormatVersion(val)) Logger.error(`Invalid format version "${val}", expected <major>.<minor>.<patch> such as 1.21.90`);
        } while (!isFormatVersion(val));

        buildOptions.format_version = val;
    }

    if (args.options.vibrant_visuals !== undefined) {
        buildOptions.vibrant_visuals = args.options.vibrant_visuals;
    } else if (!interactive) {
        buildOptions.vibrant_visuals = true;
    } else {
        const val = prompt(`Do you want Vibrant Visuals enabled? [Y/n]:`);
        buildOptions.vibrant_visuals = val === null || val.trim() === "" || /^(y|yes|true)$/i.test(val.trim());
    }

    if (args.options.type) {
        buildOptions.type = args.options.type;
    } else if (!interactive) {
        buildOptions.type = "add-on";
    } else {
        let val = prompt("Please enter the type of the project (world, add-on, skin-pack) [default: add-on]:");
        if (val === null || !["world", "add-on", "skin-pack"].includes(val)) val = "add-on";

        buildOptions.type = val as ProjectType;
    }

    if (buildOptions.type === "world") {
        if (args.options.skinpack !== undefined) {
            buildOptions.include_skin_pack = args.options.skinpack;
        } else if (!interactive) {
            buildOptions.include_skin_pack = false;
        } else {
            const val = confirm("Do you want to include a skin pack?:");
            buildOptions.include_skin_pack = val;
        }
    }

    return buildOptions as ProjectOptions;
}

async function getProjectPublishData(project: ProjectOptions, interactive: boolean): Promise<GitHubPublishData> {
    if (interactive && !confirm("Do you want to publish this project to GitHub?:")) {
        Deno.exit(0);
    }

    const owner = await getNewRepoOwner(interactive);

    const defaultName = project.name.replace(/\s/g, "-")
    let name = interactive ? prompt(`Please enter the name of the GitHub repo [default: ${defaultName}]:`) : defaultName;
    if (name === null || name === "") name = defaultName;

    return {
        owner,
        name,
        description: "A Minecraft Bedrock project created with Netherite!",
    };
}