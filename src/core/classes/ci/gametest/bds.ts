import * as path from "@std/path";
import { zip } from "@deno-library/compress";
import encoded from "../../../../templates/encoded.ts";
import { copyDirSync, JSONCParse, Logger } from "../../../utils/index.ts";
import { enableBetaApis, readLevelDat, writeLevelDat } from "./nbt.ts";
import { type GameTestEvent, parseLine, TagRun } from "./log.ts";
import { type GameTestResult, type GameTestRunner, type GameTestRunOptions, resultStatus, type TagResult } from "./runner.ts";
import { type BdsBuild, DOWNLOAD_HEADERS } from "./version.ts";

export const LEVEL_NAME = "netherite_test";

/**
 * How long to wait after `Server started.` before running tests. The packs' scripts load just after that line, and
 * GameTests register while they load, so a command sent at once can run before any test exists.
 */
const SCRIPT_SETTLE_MS = 3000;

/** Where tests are placed: just above the surface of the flat world. */
const TEST_ORIGIN = "8 -60 8";

/** Values written to `server.properties`. Ports differ from the default so a server already running isn't hit. */
export const SERVER_PROPERTIES: Record<string, string> = {
    "level-name": LEVEL_NAME,
    "level-type": "FLAT",
    "gamemode": "creative",
    "allow-cheats": "true",
    "online-mode": "false",
    "allow-list": "false",
    "server-port": "19160",
    "server-portv6": "19161",
    "content-log-console-output-enabled": "true",
    "default-player-permission-level": "operator",
};

/** Replaces or appends `key=value` lines. */
export function updateProperties(text: string, values: Record<string, string>): string {
    const remaining = new Map(Object.entries(values));
    const lines = text.split(/\r?\n/).map((line) => {
        const key = line.match(/^\s*([^#=\s]+)\s*=/)?.[1];
        if (!key || !remaining.has(key)) return line;
        const value = remaining.get(key)!;
        remaining.delete(key);
        return `${key}=${value}`;
    });

    for (const [key, value] of remaining) lines.push(`${key}=${value}`);
    return lines.join("\n");
}

/** The folder a build is extracted to. */
export function serverDir(cacheDir: string, build: BdsBuild): string {
    return path.join(cacheDir, `${build.platform}-${build.version}${build.preview ? "-preview" : ""}`);
}

const READY_MARKER = ".netherite-ready";

/**
 * Downloads and extracts a server once. Later runs reuse it.
 */
export async function ensureServer(cacheDir: string, build: BdsBuild): Promise<string> {
    const dir = serverDir(cacheDir, build);

    try {
        Deno.statSync(path.join(dir, READY_MARKER));
        return dir;
    } catch (_error) {
        // Not downloaded yet
    }

    Deno.mkdirSync(cacheDir, { recursive: true });
    await Deno.remove(dir, { recursive: true }).catch(() => {});

    const archive = `${dir}.zip`;
    Logger.log(`Downloading Bedrock Dedicated Server ${build.version} from ${build.url}`);

    const response = await fetch(build.url, { headers: DOWNLOAD_HEADERS });
    if (!response.ok || !response.body) throw new Error(`Download failed: ${response.status} ${response.statusText}`);

    const file = await Deno.open(archive, { write: true, create: true, truncate: true });
    await response.body.pipeTo(file.writable);

    try {
        Deno.mkdirSync(dir, { recursive: true });
        await zip.uncompress(archive, dir);
    } finally {
        await Deno.remove(archive).catch(() => {});
    }

    if (build.platform === "linux") Deno.chmodSync(path.join(dir, "bedrock_server"), 0o755);
    Deno.writeTextFileSync(path.join(dir, READY_MARKER), build.url);

    return dir;
}

interface PackHeader {
    uuid: string;
    version: number[] | string;
}

function packHeader(packDir: string): PackHeader {
    const manifest = JSONCParse(Deno.readTextFileSync(path.join(packDir, "manifest.json")));
    return { uuid: manifest.header.uuid, version: manifest.header.version };
}

/**
 * Writes a fresh flat world with the Beta APIs experiment and the project's packs, and configures the server.
 */
export function prepareServer(dir: string, options: Pick<GameTestRunOptions, "packs" | "modules">): void {
    const world = path.join(dir, "worlds", LEVEL_NAME);
    try {
        Deno.removeSync(world, { recursive: true });
    } catch (_error) {
        // First run
    }
    Deno.mkdirSync(world, { recursive: true });

    // The init template is a flat world with cheats on. The experiment is turned on before the first load.
    const template = Uint8Array.from(atob(encoded["level.dat"]), (c) => c.charCodeAt(0));
    const level = enableBetaApis(readLevelDat(template), { flat: true });
    Deno.writeFileSync(path.join(world, "level.dat"), writeLevelDat(level));
    Deno.writeTextFileSync(path.join(world, "levelname.txt"), LEVEL_NAME);

    const register = (kind: "behavior" | "resource", packDir: string | undefined) => {
        const list: { pack_id: string; version: PackHeader["version"] }[] = [];
        if (packDir) {
            // pack_id must be the manifest's header uuid; a module uuid silently matches nothing.
            const header = packHeader(packDir);
            copyDirSync(packDir, path.join(world, `${kind}_packs`, path.basename(path.resolve(packDir))));
            list.push({ pack_id: header.uuid, version: header.version });
        }
        Deno.writeTextFileSync(path.join(world, `world_${kind}_packs.json`), JSON.stringify(list, null, 2));
    };

    register("behavior", options.packs.behavior);
    register("resource", options.packs.resource);

    const propertiesFile = path.join(dir, "server.properties");
    let properties = "";
    try {
        properties = Deno.readTextFileSync(propertiesFile);
    } catch (_error) {
        // Written from scratch
    }
    Deno.writeTextFileSync(propertiesFile, updateProperties(properties, SERVER_PROPERTIES));

    // server-gametest is allowed by default, other modules such as server-net are not.
    const permissionsFile = path.join(dir, "config", "default", "permissions.json");
    let permissions: { allowed_modules?: string[] } = {};
    try {
        permissions = JSONCParse(Deno.readTextFileSync(permissionsFile));
    } catch (_error) {
        // Written from scratch
    }
    permissions.allowed_modules = [...new Set([...(permissions.allowed_modules ?? []), ...options.modules])];
    Deno.mkdirSync(path.dirname(permissionsFile), { recursive: true });
    Deno.writeTextFileSync(permissionsFile, JSON.stringify(permissions, null, 2));
}

/**
 * Splits a byte stream into lines.
 */
async function forEachLine(stream: ReadableStream<Uint8Array>, callback: (line: string) => void): Promise<void> {
    const decoder = new TextDecoder();
    let buffer = "";
    for await (const chunk of stream) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        lines.forEach(callback);
    }
    if (buffer) callback(buffer);
}

/**
 * Starts Bedrock Dedicated Server, sends `gametest runset <tag>` to its console for each tag and reads the results
 * from its output. The engine prints no line when a run ends, so a tag is finished when every test it announced has
 * a result, when it has no tests, or when the server goes quiet for `idleMs`.
 */
export class BdsConsoleRunner implements GameTestRunner {
    public readonly name = "bds";

    public async run(options: GameTestRunOptions): Promise<GameTestResult> {
        const started = Date.now();
        const log: string[] = [];
        const scriptErrors: string[] = [];
        const tags: TagResult[] = [];
        let experiments: string[] | undefined;

        const finish = (status: GameTestResult["status"], error?: string): GameTestResult => ({
            status, tags, scriptErrors, error, log: log.join("\n"), durationMs: Date.now() - started,
        });

        const dir = await ensureServer(options.cacheDir, options.build);
        prepareServer(dir, options);

        const executable = options.build.platform === "windows" ? path.join(dir, "bedrock_server.exe") : path.join(dir, "bedrock_server");
        const child = new Deno.Command(executable, {
            cwd: dir,
            env: options.build.platform === "linux" ? { LD_LIBRARY_PATH: dir } : {},
            stdin: "piped",
            stdout: "piped",
            stderr: "piped",
        }).spawn();

        const writer = child.stdin.getWriter();
        const send = async (command: string) => {
            log.push(`> ${command}`);
            options.onLine?.(`> ${command}`);
            await writer.write(new TextEncoder().encode(command + "\n"));
        };

        // Events are handed to whoever is waiting on them.
        let listener: ((event: GameTestEvent) => void) | undefined;
        let lastActivity = Date.now();
        let exited = false;

        const onLine = (line: string) => {
            log.push(line);
            options.onLine?.(line);

            const event = parseLine(line);
            if (!event) return;

            if (event.kind === "experiments") experiments = event.experiments;
            if (event.kind === "script-error") scriptErrors.push(event.message);
            if (event.kind !== "ready" && event.kind !== "quit") lastActivity = Date.now();
            listener?.(event);
        };

        const output = Promise.all([forEachLine(child.stdout, onLine), forEachLine(child.stderr, onLine)]);
        const status = child.status.then((value) => { exited = true; return value; });

        const deadline = started + options.timeoutMs;

        /** Resolves when `done` returns true for an event, or with false on timeout, idle or exit. */
        const waitFor = (done: (event: GameTestEvent) => boolean, idleMs?: number): Promise<"done" | "timeout" | "idle" | "exited"> => {
            return new Promise((resolve) => {
                const timer = setInterval(() => {
                    if (exited) settle("exited");
                    else if (Date.now() > deadline) settle("timeout");
                    else if (idleMs !== undefined && Date.now() - lastActivity > idleMs) settle("idle");
                }, 250);

                const settle = (result: "done" | "timeout" | "idle" | "exited") => {
                    clearInterval(timer);
                    listener = undefined;
                    resolve(result);
                };

                listener = (event) => { if (done(event)) settle("done"); };
            });
        };

        const stop = async () => {
            if (!exited) {
                try {
                    await send("stop");
                    const quit = await Promise.race([status.then(() => true), new Promise((r) => setTimeout(() => r(false), 30_000))]);
                    if (!quit) child.kill();
                } catch (_error) {
                    try { child.kill(); } catch (_ignored) { /* already gone */ }
                }
            }
            try { await writer.close(); } catch (_error) { /* already closed */ }
            await status;
            await output;
        };

        try {
            const ready = await waitFor((event) => event.kind === "ready");
            if (ready !== "done") {
                await stop();
                return finish("error", `The server did not start (${ready}).`);
            }

            if (!experiments?.includes("gtst")) {
                await stop();
                return finish("error", `The Beta APIs experiment is not active in the test world (experiments: ${experiments?.join(", ") || "none"}).`);
            }

            await new Promise((resolve) => setTimeout(resolve, SCRIPT_SETTLE_MS));

            await send("gamerule sendcommandfeedback true");
            await send("gamerule domobspawning false");
            await send("gamerule dodaylightcycle false");
            await send("gamerule doweathercycle false");
            await send("tickingarea add 0 -64 0 128 120 128 netherite_tests true");

            for (const tag of options.tags) {
                const run = new TagRun(tag);
                lastActivity = Date.now();
                const done = waitFor((event) => run.apply(event) && run.finished, options.idleMs);
                await send(`execute in overworld positioned ${TEST_ORIGIN} run gametest runset ${tag}`);
                const outcome = await done;

                tags.push({ tag, expected: run.expected, noTests: run.noTests, outcomes: run.outcomes });

                if (outcome === "timeout" || outcome === "exited") {
                    await stop();
                    return finish("error", outcome === "timeout"
                        ? `The run timed out after ${Math.round(options.timeoutMs / 1000)}s while running tag ${tag}.`
                        : `The server exited while running tag ${tag}.`);
                }

                if (outcome === "idle" && run.expected === undefined) {
                    await stop();
                    return finish("error", `The server did not start tag ${tag} within ${Math.round(options.idleMs / 1000)}s.`);
                }
            }

            await stop();
            return finish(resultStatus(tags, scriptErrors));
        } catch (error) {
            await stop().catch(() => {});
            return finish("error", error instanceof Error ? error.message : String(error));
        }
    }
}
