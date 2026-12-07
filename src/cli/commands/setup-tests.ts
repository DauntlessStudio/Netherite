import * as path from "@std/path";
import { Command, type CommandData } from "../command.ts";
import { Config } from "../../core/classes/index.ts";
import { npmVersions, pickGametestVersion } from "../../core/classes/ci/gametest/version.ts";
import { SCRIPT_ENTRY } from "../../core/classes/ci/checker.ts";
import { JSONCParse, Logger } from "../../core/utils/index.ts";
import { TemplateFile } from "../../templates/index.ts";

interface SetupTestsCommandData extends CommandData {
    options: {
        force?: boolean;
    }
}

/** The line `setup-tests` adds to main.ts. */
export const TESTS_IMPORT = `import "../tests/index.ts";`;

/**
 * Adds the tests import to the top of main.ts, unless it is already there.
 * @returns Whether main.ts was changed.
 */
export function addTestsImport(source: string): string | undefined {
    if (/import\s+["']\.\.\/tests\/index\.ts["']/.test(source)) return undefined;
    return `${TESTS_IMPORT}\n${source}`;
}

export default new Command<SetupTestsCommandData>({
    name: "setup-tests",
    usage: {
        description: "Adds a GameTest suite in src/behavior_pack/tests, the @minecraft/server-gametest dependency and the import that loads the suite in beta builds",
        usage: "[--force]",
        flags: {
            force: {
                type: "boolean",
                description: "Overwrite test files that already exist",
                optional: true,
            },
        },
    },
    parse: {
        boolean: ["force"],
    },
    validateArgs(_args) {
        return _args.options.force === undefined || typeof _args.options.force === "boolean";
    },
    async action(_args) {
        await Config.ingestConfig();

        if (Config.Options.type === "skin-pack") {
            Logger.error("Skin packs have no scripts to test.");
            Deno.exit(1);
        }

        await addDependency();

        const result = await TemplateFile.write("tests", { overwrite: _args.options.force === true });
        result.written.forEach((file) => Logger.log(`[${Logger.Colors.green("write")}] ${file}`));
        result.skipped.forEach((file) => Logger.log(`[${Logger.Colors.yellow("skip")}] ${file} exists, use --force to replace it`));

        const mainPath = path.join(Deno.cwd(), SCRIPT_ENTRY);
        try {
            const updated = addTestsImport(Deno.readTextFileSync(mainPath));
            if (updated) {
                Deno.writeTextFileSync(mainPath, updated);
                Logger.log(`[${Logger.Colors.green("update")}] ${SCRIPT_ENTRY}`);
            }
        } catch (_error) {
            Logger.warn(`${SCRIPT_ENTRY} does not exist. Add ${TESTS_IMPORT} to your script entry point.`);
        }

        Logger.log(Logger.Colors.green("GameTests are set up. See src/behavior_pack/tests/README.md, and run them with netherite test --accept-eula."));
    },
}).register();

/**
 * Adds `@minecraft/server-gametest` to deno.json at the version published for the project's format_version.
 * The version is exact: a caret range would let it drift to a newer game version than the server runs.
 */
async function addDependency(): Promise<void> {
    const denoPath = path.join(Deno.cwd(), "deno.json");
    const deno = JSONCParse(Deno.readTextFileSync(denoPath));
    deno.imports ??= {};

    if (deno.imports["@minecraft/server-gametest"]) {
        Logger.log(`@minecraft/server-gametest is already in deno.json (${deno.imports["@minecraft/server-gametest"]}).`);
        return;
    }

    const formatVersion = Config.Options.format_version;
    let picked: ReturnType<typeof pickGametestVersion>;
    try {
        picked = pickGametestVersion(formatVersion, await npmVersions("@minecraft/server-gametest"));
    } catch (error) {
        Logger.error(`Could not read @minecraft/server-gametest versions from npm: ${error}`);
        Deno.exit(1);
    }

    if (!picked) {
        Logger.error(`No @minecraft/server-gametest release was found for format_version ${formatVersion}.`);
        Deno.exit(1);
    }

    if (!picked.exact) {
        Logger.warn(`No @minecraft/server-gametest release matches format_version ${formatVersion} exactly, using ${picked.version}.`);
    }

    deno.imports["@minecraft/server-gametest"] = `npm:@minecraft/server-gametest@${picked.version}`;
    Deno.writeTextFileSync(denoPath, JSON.stringify(deno, null, "\t") + "\n");
    Logger.log(`[${Logger.Colors.green("update")}] deno.json: @minecraft/server-gametest@${picked.version}`);
}
