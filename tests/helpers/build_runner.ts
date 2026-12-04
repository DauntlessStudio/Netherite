/**
 * Builds the project in the current working directory, without creating junctions into the Minecraft directory.
 * Spawned by integration tests with `cwd` set to a temporary copy of a fixture, because several build classes
 * capture `Deno.cwd()` when they are first imported.
 */
import { Project } from "../../src/core/classes/index.ts";

await Project.build({ ignoreSymlinks: true, silent: true });
