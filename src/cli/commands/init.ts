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
				description: "The name of the project, will prompt if missing",
				optional: true,
			},
			author: {
				type: "string",
				description: "The author of the project, will prompt if missing",
				optional: true,
			},
			namespace: {
				type: "string",
				description: "The namespace of the project, will prompt if missing",
				optional: true,
			},
			format_version: {
				type: "string",
				description: "The format version of the project as <major>.<minor>.<patch>, will prompt if missing. Use 'latest' to get the latest version",
				optional: true,
			},
			type: {
				type: "string",
				description: "The type of the project, will prompt if missing",
				optional: true,
			},
			skinpack: {
				type: "boolean",
				description: "When the type is a world or add-on, should a skin pack be included? Use --no-skinpack for no. Will prompt if missing",
				optional: true,
			},
			vibrant_visuals: {
				type: "boolean",
				description: "Should the project have PBR enabled for the Resource Pack? Use --no-vibrant_visuals for no. Will prompt if missing",
				optional: true,
			},
            publish: {
                type: "boolean",
                description: "Use --no-publish if you don't want a prompt to publish to GitHub",
                optional: true,
            },
            ci: {
                type: "boolean",
                description: "Add the GitHub Actions workflows and the GameTest suite, like netherite ci",
                optional: true,
            },
            "accept-eula": {
                type: "boolean",
                description: "With --ci, agree to the Minecraft EULA (https://www.minecraft.net/eula) for the project's test runs, including CI. Sets tests.accept_eula in netherite.config.ts. When every project flag is given, init never asks",
                optional: true,
            }
		},
	},
	async action(_args) {
        await versionCheck();
        // Only ask about the EULA when init is already asking questions: a run with every flag must not wait for input.
        const interactive = needsPrompt(_args);
        const projectOptions = await getProjectBuildData(_args);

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

        // If user didn't explicitly use --no-publish
        if (_args.options.publish || _args.options.publish === undefined) {
            try {
                const url = await publishToGitHub(await getProjectPublishData(projectOptions));
                Logger.log(`Successfully published ${projectOptions.name} to ${url}`);
            } catch (error) {
                Logger.error(String(error));
                Deno.exit(1);
            }

            await addLabelsToRepo(true);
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

/** Whether getProjectBuildData will prompt for a project option the flags left out. */
export function needsPrompt(args: InitCommandData): boolean {
    const { name, author, namespace, format_version, type, vibrant_visuals, skinpack } = args.options;
    return !name || !author || !namespace || !format_version || !type || vibrant_visuals === undefined || (type === "world" && skinpack === undefined);
}

async function versionCheck(): Promise<void> {
    try {
        const installed = Config.InstalledNetheriteVersion;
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

async function getProjectBuildData(args: InitCommandData): Promise<ProjectOptions> {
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
    } else {
        const val = prompt(`Do you want Vibrant Visuals enabled? [Y/n]:`);
        buildOptions.vibrant_visuals = val === null || val.trim() === "" || /^(y|yes|true)$/i.test(val.trim());
    }

    if (args.options.type) {
        buildOptions.type = args.options.type;
    } else {
        let val = prompt("Please enter the type of the project (world, add-on, skin-pack) [default: add-on]:");
        if (val === null || !["world", "add-on", "skin-pack"].includes(val)) val = "add-on";

        buildOptions.type = val as ProjectType;
    }

    if (buildOptions.type === "world") {
        if (args.options.skinpack !== undefined) {
            buildOptions.include_skin_pack = args.options.skinpack;
        } else {
            const val = confirm("Do you want to include a skin pack?:");
            buildOptions.include_skin_pack = val;
        }
    }

    return buildOptions as ProjectOptions;
}

async function getProjectPublishData(project: ProjectOptions): Promise<GitHubPublishData> {
    if (!confirm("Do you want to publish this project to GitHub?:")) {
        Deno.exit(0);
    }

    const owner = await getNewRepoOwner();

    const defaultName = project.name.replace(/\s/g, "-")
    let name = prompt(`Please enter the name of the GitHub repo [default: ${defaultName}]:`);
    if (name === null || name === "") name = defaultName;

    return {
        owner,
        name,
        description: "A Minecraft Bedrock project created with Netherite!",
    };
}