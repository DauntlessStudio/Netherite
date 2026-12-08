import * as path from "@std/path";
import { Config } from "../../core/classes/index.ts";
import { minimumDependencyAgeMs, type NpmRelease, npmReleases, pickGametestVersion } from "../../core/classes/ci/gametest/version.ts";
import { SCRIPT_ENTRY } from "../../core/classes/ci/checker.ts";
import { JSONCParse, Logger } from "../../core/utils/index.ts";
import { TemplateFile } from "../../templates/index.ts";

/** The line `setup-tests` adds to main.ts. */
export const TESTS_IMPORT = `import "./tests/index.ts";`;

/**
 * Adds the tests import to the top of main.ts, unless it is already there.
 * @returns The new source, or undefined when main.ts already has the import.
 */
export function addTestsImport(source: string): string | undefined {
    if (/import\s+["']\.\/tests\/index\.ts["']/.test(source)) return undefined;
    return `${TESTS_IMPORT}\n${source}`;
}

export interface SetupTestsOptions {
    /** Replace test files that already exist. */
    force?: boolean;
}

/**
 * Sets up the GameTest suite in the project in the current directory: the `@minecraft/server-gametest` dependency,
 * the files in `src/behavior_pack/scripts/tests` and the import in main.ts. Used by `setup-tests`, `ci` and `init --ci`.
 * Expects `Config` options to be set. Throws when the dependency can't be resolved.
 */
export async function setupTests(options: SetupTestsOptions = {}): Promise<void> {
    await addDependency();

    const result = await TemplateFile.write("tests", { overwrite: options.force === true });
    result.written.forEach((file) => Logger.log(`[${Logger.Colors.green("write")}] ${file}`));
    result.skipped.forEach((file) => Logger.log(`[${Logger.Colors.yellow("skip")}] ${file} exists`));

    const mainPath = path.join(Deno.cwd(), SCRIPT_ENTRY);
    let source: string;
    try {
        source = Deno.readTextFileSync(mainPath);
    } catch (_error) {
        Logger.warn(`${SCRIPT_ENTRY} does not exist. Add ${TESTS_IMPORT} to your script entry point.`);
        return;
    }

    const updated = addTestsImport(source);
    if (updated) {
        Deno.writeTextFileSync(mainPath, updated);
        Logger.log(`[${Logger.Colors.green("update")}] ${SCRIPT_ENTRY}`);
    }
}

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
    let releases: NpmRelease[];
    try {
        releases = await npmReleases("@minecraft/server-gametest");
    } catch (error) {
        throw new Error(`Could not read @minecraft/server-gametest versions from npm: ${error}`);
    }

    // Deno won't install a version younger than the minimum dependency age (24 hours by default), so leave those out.
    const minAge = minimumDependencyAgeMs(deno.minimumDependencyAge, "npm:@minecraft/server-gametest");
    const installable = releases.filter((release) => release.published === undefined || Date.now() - release.published >= minAge);

    const picked = pickGametestVersion(formatVersion, installable.map((release) => release.version));
    const exact = releases.find((release) => release.version === `1.0.0-beta.${formatVersion}-stable`);
    const exactTooNew = exact && !installable.includes(exact);
    const installableAt = exactTooNew ? new Date(exact.published! + minAge).toISOString() : "";

    if (!picked) {
        if (exactTooNew) throw new Error(`@minecraft/server-gametest ${exact.version} is too new for Deno's minimum dependency age. Run netherite setup-tests again after ${installableAt}.`);
        throw new Error(`No @minecraft/server-gametest release was found for format_version ${formatVersion}.`);
    }

    if (exactTooNew) {
        Logger.warn(`@minecraft/server-gametest ${exact.version} matches format_version ${formatVersion}, but Deno won't install it until ${installableAt} (minimum dependency age). Using ${picked.version} until then.`);
    } else if (!picked.exact) {
        Logger.warn(`No @minecraft/server-gametest release matches format_version ${formatVersion} exactly, using ${picked.version}.`);
    }

    deno.imports["@minecraft/server-gametest"] = `npm:@minecraft/server-gametest@${picked.version}`;
    Deno.writeTextFileSync(denoPath, JSON.stringify(deno, null, "\t") + "\n");
    Logger.log(`[${Logger.Colors.green("update")}] deno.json: @minecraft/server-gametest@${picked.version}`);
}
