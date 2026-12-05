/**
 * Runs `*.mod.ts` files through the module daemon and prints what each run returned, as JSON on the last line of
 * stdout. Spawned by tests with `cwd` set to a temporary project, because the daemon is started with that
 * project's `deno.json`.
 *
 * The first argument is a JSON array of steps, run in order against one daemon:
 * - `{ "run": "<path>" }` runs a mod file and records the file names of the endpoints its writeables returned.
 * - `{ "write": "<path>", "content": "<text>" }` writes a file, e.g. to change a dependency between runs.
 */
import * as path from "@std/path";
import { ModuleManager } from "../../src/core/classes/index.ts";

type Step = { run: string } | { write: string; content: string };

const steps: Step[] = JSON.parse(Deno.args[0]);
const results: string[][] = [];

try {
    for (const step of steps) {
        if ("write" in step) {
            Deno.writeTextFileSync(path.resolve(step.write), step.content);
            continue;
        }

        const responses = await ModuleManager.run(path.resolve(step.run), {});
        results.push(responses.map(({ endpoint }) => path.basename(endpoint)).sort());
    }
} finally {
    ModuleManager.shutdown();
}

console.log(JSON.stringify(results));
