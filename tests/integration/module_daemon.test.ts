import { assertEquals } from "@std/assert";
import * as path from "@std/path";
import { JSONCParse } from "../../src/core/utils/fileIO.ts";

const repoRoot = path.resolve(path.dirname(path.fromFileUrl(import.meta.url)), "..", "..");

/** Creates an empty project whose `deno.json` resolves `@coldiron/netherite/api` to this repository. */
function prepareProject(): string {
    const dir = Deno.makeTempDirSync({ prefix: "netherite_daemon_" });
    const repoConfig = JSONCParse(Deno.readTextFileSync(path.join(repoRoot, "deno.json")));

    Deno.writeTextFileSync(path.join(dir, "deno.json"), JSON.stringify({
        imports: {
            ...repoConfig.imports,
            "@coldiron/netherite/api": path.toFileUrl(path.join(repoRoot, "src", "api", "api.ts")).href,
        },
    }, null, "\t"));

    Deno.mkdirSync(path.join(dir, "src", "shared"), { recursive: true });
    return dir;
}

type Step = { run: string } | { write: string; content: string };

/** Runs the steps against one daemon in `dir` and returns, per run step, the file names its writeables returned. */
async function runModules(dir: string, steps: Step[]): Promise<string[][]> {
    const output = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "module_runner.ts"), JSON.stringify(steps)],
        cwd: dir,
        stdout: "piped",
        stderr: "piped",
    }).output();

    const decoder = new TextDecoder();
    const stdout = decoder.decode(output.stdout);
    if (!output.success) throw new Error(`Module runner failed (code ${output.code})\n${stdout}\n${decoder.decode(output.stderr)}`);

    return JSON.parse(stdout.trim().split("\n").at(-1)!);
}

function itemSource(identifier: string): string {
    return `new netherite.MinecraftServerItem({ format_version: "$FORMATVERSION", "minecraft:item": { description: { identifier: ${identifier} }, components: {} } });`;
}

const modImportingNames = `
import * as netherite from "@coldiron/netherite/api";
import { NAMES } from "./shared/names.ts";

for (const name of NAMES) ${itemSource("name")}
`;

function namesSource(names: string[]): string {
    return `export const NAMES = ${JSON.stringify(names)};\n`;
}

Deno.test({
    name: "module daemon: a changed dependency is used by the next run of the mod file",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareProject();

        try {
            Deno.writeTextFileSync(path.join(dir, "src", "shared", "names.ts"), namesSource(["alpha"]));
            Deno.writeTextFileSync(path.join(dir, "src", "entities.mod.ts"), modImportingNames);

            const results = await runModules(dir, [
                { run: "src/entities.mod.ts" },
                { write: "src/shared/names.ts", content: namesSource(["beta", "gamma"]) },
                { run: "src/entities.mod.ts" },
            ]);

            assertEquals(results, [["alpha.json"], ["beta.json", "gamma.json"]]);
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});

Deno.test({
    name: "module daemon: writeables constructed in a shared dependency are returned to every mod file that imports it",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
        const dir = prepareProject();

        try {
            Deno.writeTextFileSync(path.join(dir, "src", "shared", "names.ts"), `
import * as netherite from "@coldiron/netherite/api";
${itemSource(`"shared_item"`)}
${namesSource(["alpha"])}`);
            Deno.writeTextFileSync(path.join(dir, "src", "first.mod.ts"), modImportingNames);
            Deno.writeTextFileSync(path.join(dir, "src", "second.mod.ts"), modImportingNames);

            const results = await runModules(dir, [
                { run: "src/first.mod.ts" },
                { run: "src/second.mod.ts" },
            ]);

            assertEquals(results, [["alpha.json", "shared_item.json"], ["alpha.json", "shared_item.json"]]);
        } finally {
            await Deno.remove(dir, { recursive: true });
        }
    },
});
