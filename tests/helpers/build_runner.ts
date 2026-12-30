/**
 * Builds the project in the current working directory, without creating junctions into the Minecraft directory.
 * Spawned by integration tests with `cwd` set to a temporary copy of a fixture, because several build classes
 * capture `Deno.cwd()` when they are first imported.
 *
 * Flags: `--beta` mirrors `netherite build --beta`. `--spinner` builds without `silent`, as the CLI does, so tests
 * can check what a user sees. `--production` builds for the production environment, as `netherite export` does.
 */
import { Config, Project } from "../../src/core/classes/index.ts";

Config.Beta = Deno.args.includes("--beta");

await Project.build({
    ignoreSymlinks: true,
    silent: !Deno.args.includes("--spinner"),
    environment: Deno.args.includes("--production") ? "production" : "development",
});
