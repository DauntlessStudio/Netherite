import * as path from "@std/path";
import { TemplateFile } from "../../templates/index.ts";
import { emptyDirectorySync } from "../utils/index.ts";
import { Config, Script, Manifest, Language, Static, Module, World, ModuleManager, CompositeJSON } from "./index.ts";
import { Logger } from "../utils/logger.ts";
import type { UUIDCategory } from "../utils/uuid.ts";

// TODO: Possibly remove skin-pack as an option and instead build a skin pack with the world or add-on
// TODO: Generate level.dat and world_icon.jpeg for world projects
export type ProjectType = "world"|"add-on"|"skin-pack";
export type EnvironmentType = "development" | "production";

/**
 * Hides Creator Tools validation results from `netherite validate`.
 * Every field that is given must match; omitted fields match anything.
 */
export interface ValidateIgnore {
    /** The generator that reported the issue, the first part of its id, such as `JSONF` in `JSONF,401`. */
    generator: string;
    /** The check number within the generator, the second part of its id, such as `401` in `JSONF,401`. */
    index?: number;
    /** A glob matched against the reported file path, such as `**\/entities/*.json`. */
    path?: string;
    /** Why the issue is ignored. Printed with the results. */
    reason?: string;
}

/**
 * Options for `netherite validate`.
 */
export interface ValidateOptions {
    /** The Creator Tools validation suite. Defaults to `addon` for add-ons and `main` otherwise. */
    suite?: "main" | "addon" | "currentplatform" | "all";
    /** The lowest severity that fails validation. Defaults to `error`. */
    fail_on?: "error" | "warning";
    /** Issues that are always ignored. */
    ignore?: ValidateIgnore[];
    /** Named groups of extra ignore rules, chosen with `netherite validate --profile <name>`. */
    profiles?: Record<string, ValidateIgnore[]>;
}

/**
 * Options for `netherite test`.
 */
export interface TestOptions {
    /**
     * Agrees to the Minecraft EULA (https://www.minecraft.net/eula) for GameTest runs of this project, locally and in CI.
     * Downloading and running Bedrock Dedicated Server requires it. `netherite setup-tests` and `netherite ci` ask and set it.
     */
    accept_eula?: boolean;
    /**
     * The Bedrock Dedicated Server build to run, such as `1.21.90.3`, or `latest`/`preview`.
     * Defaults to the newest build of `format_version`.
     */
    bds_version?: string;
    /** GameTest tags to run with `gametest runset`. Defaults to every test. */
    tags?: string[];
    /** Fails the run when the tests have not finished after this many seconds. Defaults to 600. */
    timeout_seconds?: number;
}

interface ProjectOptionsBase {
    type: ProjectType;
    name: string;
    author: string;
    namespace: string;
    format_version: string;
    uuid: string;
    /**
     * Fixed manifest UUIDs, for projects converted to Netherite that must keep the UUIDs they were released with.
     * Categories left out are derived from `uuid` as usual.
     * @example { behavior: "8c3f1d2e-6b4a-4f7e-9d21-3a5b6c7d8e9f", resource: "1f2e3d4c-5b6a-4789-8abc-def012345678" }
     */
    uuids?: Partial<Record<UUIDCategory, string>>;
    version: `${number}.${number}.${number}`;
    vibrant_visuals?: boolean;
    /** Options for `netherite validate`. */
    validate?: ValidateOptions;
    /** Options for `netherite test`. */
    tests?: TestOptions;
};

interface ProjectOptionsWorld extends ProjectOptionsBase {
    type: "world";
    include_skin_pack?: boolean;
    random_seed?: boolean;
}

interface ProjectOptionsAddOn extends ProjectOptionsBase {
    type: "add-on";
    include_skin_pack?: boolean;
    random_seed?: boolean;
}

interface ProjectOptionsSkinPack extends ProjectOptionsBase {
    type: "skin-pack";
}

interface ProjectOptionsExtended {
    environment: EnvironmentType;
}

/**
 * The configuration data defined in `netherite.config.ts`.
 */
export type ProjectConfig = ProjectOptionsWorld | ProjectOptionsAddOn | ProjectOptionsSkinPack;
/**
 * The extended configuration that includes values provided by Netherite itself.
 */
export type ProjectOptions = ProjectConfig & ProjectOptionsExtended;

export class Project {
    private static readonly processDir: string = Deno.cwd();
    private static rebuildCallback: () => void;

    public static async init(options: ProjectOptions): Promise<void> {
        Config.setOptions(options);

        const projectDir = path.join(this.processDir, options.name);

        Deno.mkdirSync(projectDir, {recursive: true});
        Deno.chdir(projectDir);

        Logger.Spinner.start("Creating Directories...");
        this.createDirectories();
        
        Logger.Spinner.update("Creating Files...");
        await this.createFiles();

        Logger.Spinner.update("Installing Dependencies...");
        await this.installDependencies();

        Logger.Spinner.update("Building Project...");
        await new Deno.Command("netherite", {args: ["build", "-s"]}).output();

        Logger.Spinner.succeed("Project created successfully!");
    }

    public static async build(options?: {watch?: boolean, ignoreSymlinks?: boolean, silent?: boolean, environment?: EnvironmentType}): Promise<void> {
        const cachedTime = Date.now();

        if (options?.silent !== true) Logger.Spinner.start("Building Project...");

        try {
            Manifest.reset();
            await Config.ingestConfig(options?.environment);
        } catch (error) {
            if (options?.silent !== true) Logger.Spinner.fail("Build Failed");
            Logger.error(String(error));
            // The daemon already ran netherite.config.ts. Deno.exit skips the CLI's cleanup, and on Linux a daemon
            // left running keeps the inherited stdout/stderr open, so anything waiting for them never finishes.
            ModuleManager.shutdown();
            Deno.exit(1);
        }

        try {
            emptyDirectorySync(path.join(Deno.cwd(), "dist"));

            if (Config.Options.type !== "skin-pack") {
                if (options?.ignoreSymlinks !== true) this.createSymlinks(options?.environment ?? "development");
                emptyDirectorySync(Config.Paths.bp.root);
                emptyDirectorySync(Config.Paths.rp.root);
            }

            await Module.build(options?.watch);
            await Static.build(options?.watch);
            await Script.build(options?.watch);
            Language.build();
            CompositeJSON.build();
            await Manifest.build();
        } catch (error) {
            // Stop the spinner before logging: while it spins, Logger holds messages until it stops, so an error
            // thrown past this point used to be held and lost when the process exited.
            if (options?.silent !== true) Logger.Spinner.fail("Build Failed");
            Logger.error(error instanceof Error ? error.message : String(error));
            if (error instanceof Error && error.stack) Logger.log(error.stack, true);
            ModuleManager.shutdown();
            Deno.exit(1);
        }

        if (!options?.watch) ModuleManager.shutdown();
        if (options?.silent !== true) Logger.Spinner.succeed(`Project built in ${((Date.now() - cachedTime) / 1000).toFixed(2)}s`);
        if (options?.watch) Logger.log("Watching for changes...");

        this.rebuildCallback = () => this.build(options);
    }

    public static async rebuild(): Promise<void> {
        Module.endWatch();
        Static.endWatch();
        await Script.endWatch();
        Language.endWatch();
        CompositeJSON.endWatch();

        if (this.rebuildCallback) this.rebuildCallback();
        else {
            Logger.error(`[FATAL] Cannot trigger rebuild before build finishes!`);
            Deno.exit(1);
        }
    }

    private static createDirectories(): void {
        Deno.mkdirSync(path.join(Deno.cwd(), "src/modules"), {recursive: true});
        this.createSymlinks("development");
    }

    private static createSymlinks(env: EnvironmentType): void {
        if (Config.Options.type === "skin-pack") return;

        // Split prevents pack names from exceeding 10 characters which violates publishing rules
        const projectNamespace = env === "production" ? Config.PackName.slice(-7) : Config.PackName;

        const mojangBP = path.join(Config.MojangDirectory, "development_behavior_packs", projectNamespace + "_bp");
        const mojangRP = path.join(Config.MojangDirectory, "development_resource_packs", projectNamespace + "_rp");

        try {
            Deno.mkdirSync(mojangBP, {recursive: true});
            Deno.mkdirSync(mojangRP, {recursive: true});
        } catch (_error) {
            // Directory already exists
        }

        try {
            if (Config.Options.type === "world") {
                Deno.mkdirSync(path.join(Deno.cwd(), "dist/Content/world_template/behavior_packs"), {recursive: true});
                Deno.mkdirSync(path.join(Deno.cwd(), "dist/Content/world_template/resource_packs"), {recursive: true});
            } else if (Config.Options.type === "add-on") {
                Deno.mkdirSync(path.join(Deno.cwd(), "dist/Content/behavior_packs"), {recursive: true});
                Deno.mkdirSync(path.join(Deno.cwd(), "dist/Content/resource_packs"), {recursive: true});
            }
        } catch (_error) {
            // Dist already exists
        }

        try {
            if (Config.Options.type === "world") {
                Deno.symlinkSync(mojangBP, path.join(Deno.cwd(), "dist/Content/world_template/behavior_packs", projectNamespace + "_bp"), {type: "junction"});
                Deno.symlinkSync(mojangRP, path.join(Deno.cwd(), "dist/Content/world_template/resource_packs", projectNamespace + "_rp"), {type: "junction"});
            } else if (Config.Options.type === "add-on") {
                Deno.symlinkSync(mojangBP, path.join(Deno.cwd(), "dist/Content/behavior_packs", projectNamespace + "_bp"), {type: "junction"});
                Deno.symlinkSync(mojangRP, path.join(Deno.cwd(), "dist/Content/resource_packs", projectNamespace + "_rp"), {type: "junction"});
            }
        } catch (_error) {
            // Symlink already exists
        }
    }

    private static async createFiles(): Promise<void> {
        await TemplateFile.write();
    }

    private static async installDependencies(): Promise<void> {
        await new Deno.Command("deno", {args: ["add", "npm:@minecraft/server", "npm:@minecraft/server-ui"]}).output();

        // Pin the Netherite that ran init. It is already installed globally, so Deno's minimum dependency age doesn't apply.
        const netherite = `jsr:@coldiron/netherite@${Config.InstalledNetheriteVersion}`;
        const added = await new Deno.Command("deno", {args: ["add", "--min-dep-age=0", netherite]}).output();
        if (!added.success) {
            Logger.warn(`Could not add ${netherite}, adding the latest published version instead.`);
            await new Deno.Command("deno", {args: ["add", "jsr:@coldiron/netherite"]}).output();
        }

        // Write the CLI that `netherite build` runs (with --cached-only, see cli/utils/jsr.ts) into deno.lock.
        await new Deno.Command("deno", {args: ["cache", "--min-dep-age=0", `jsr:@coldiron/netherite@${Config.LocalNetheriteVersion}/cli`]}).output();
    }
}