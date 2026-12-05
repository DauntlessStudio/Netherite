/**
 * Builds the project in the current working directory with `--watch`, without creating junctions into the Minecraft
 * directory, and keeps watching until stdin closes. Spawned by integration tests with `cwd` set to a temporary copy of
 * a fixture, because several build classes capture `Deno.cwd()` when they are first imported.
 *
 * Prints `Watching for changes...` once the first build is done. Closing stdin shuts down the module daemon and
 * exits: killing this process instead would leave the daemon running.
 */
import { ModuleManager, Project } from "../../src/core/classes/index.ts";

await Project.build({ ignoreSymlinks: true, silent: true, watch: true });

// Resolves when the test closes stdin.
for await (const _ of Deno.stdin.readable) {
    // Input is ignored
}

ModuleManager.shutdown();
Deno.exit(0);
