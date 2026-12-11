import * as path from "@std/path";
import * as esbuild from "esbuild";
import {denoPlugins} from "@luca/esbuild-deno-loader";
import { Config } from "../config.ts";
import { writeTextToDist } from "../../utils/index.ts";
import { Logger } from "../../utils/logger.ts";
import { isNativeMinecraftModule } from "../../utils/manifest_deps.ts";

/**
 * Leaves native `@minecraft/*` script modules (which the game provides) as imports, and lets library packages such as
 * `@minecraft/math` and `@minecraft/vanilla-data` fall through to the Deno loader so they are bundled.
 * Must be registered before `denoPlugins()`, since esbuild runs onResolve callbacks in plugin order.
 */
const minecraftExternals: esbuild.Plugin = {
    name: "netherite-minecraft-externals",
    setup(build) {
        build.onResolve({ filter: /^@minecraft\// }, (args) =>
            isNativeMinecraftModule(args.path) ? { path: args.path, external: true } : undefined);
    },
};

export class Script {
    private static buildOptions?: esbuild.BuildOptions;
    private static context?: esbuild.BuildContext<esbuild.BuildOptions>;
    private static buildError: boolean = false;
    private static endWatchCallback: () => Promise<void>;

    public static minify: boolean = false;

    public static async build(watch?: boolean): Promise<void> {
        if (Config.Options.type === "skin-pack") return;
        
        try {
            Deno.statSync(path.join(Deno.cwd(), "src/behavior_pack/scripts/main.ts"));
        } catch (_error) {
            console.error("No main script found in src/behavior_pack/scripts/main.ts");
            return;
        }
    
        this.buildOptions = {
            plugins: [minecraftExternals, ...denoPlugins()],
            entryPoints: ["./src/behavior_pack/scripts/main.ts"],
            outfile: Config.Paths.bp.scripts + `/main.js`,
            bundle: true,
            sourcemap: "inline",
            format: "esm",
            logLevel: watch ? "info" : undefined,
            write: false,
            minify: this.minify,
            // Resolved at bundle time rather than by the keyword pass on main.js, so code behind `if ($BETA)`
            // (such as the GameTest suite) is removed from non-beta bundles instead of shipping inert.
            define: { "$BETA": String(Config.Beta) },
        };
    
        if (watch) {
            this.watch();
        } else {
            const result = await esbuild.build(this.buildOptions);
            for (const out of result.outputFiles ?? []) {
                writeTextToDist(out.path, out.text);
            }
        }
    }

    public static async watch(): Promise<void> {
        if (!this.buildOptions) {
            throw new Error("Build options are not set. Please run build() first.");
        }

        let firstRun = false;

        try {
            if (!this.context) {
                firstRun = true;
                this.context = await esbuild.context(this.buildOptions);
                this.endWatchCallback = async () => {
                    await this.context?.cancel();
                    await this.context?.dispose();
                    this.context = undefined;
                }
            }

            const result = await this.context.rebuild();
            
            for (const out of result.outputFiles ?? []) {
                writeTextToDist(out.path, out.text);
            }

            if (this.buildError) {
                console.clear();
                this.buildError = false;
            }

            if (!firstRun) Logger.log("Rebuilt Scripts...");
        } catch (_error) {
            // Build options ensure that detailed error message is printed, avoid crash and continue watching
            this.buildError = true;
        }
    }

    public static async endWatch(): Promise<void> {
        if (this.endWatchCallback) await this.endWatchCallback();
    }
}