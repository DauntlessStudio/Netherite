import { assert, assertEquals } from "@std/assert";
import * as path from "@std/path";
import { prepareFixture, repoRoot } from "../helpers/fixture.ts";

/** How long to wait for the watcher to react to a change. Generous, because each mod file run spawns a Worker. */
const TIMEOUT = 20_000;

/** A running `netherite build --watch` on a fixture copy, with its combined output collected as it arrives. */
class Watcher {
    public log = "";
    private readonly child: Deno.ChildProcess;
    private readonly stdin: WritableStreamDefaultWriter<Uint8Array>;
    private readonly readers: Promise<void>[];

    constructor(dir: string) {
        this.child = new Deno.Command(Deno.execPath(), {
            args: ["run", "-A", "--config", path.join(repoRoot, "deno.json"), path.join(repoRoot, "tests", "helpers", "watch_runner.ts")],
            cwd: dir,
            stdin: "piped",
            stdout: "piped",
            stderr: "piped",
        }).spawn();

        this.stdin = this.child.stdin.getWriter();
        this.readers = [this.child.stdout, this.child.stderr].map(async (stream) => {
            for await (const chunk of stream.pipeThrough(new TextDecoderStream())) this.log += chunk;
        });
    }

    /** Closes stdin, which makes the runner shut down the module daemon and exit. */
    public async stop(): Promise<void> {
        await this.stdin.close().catch(() => {});
        await this.child.status;
        await Promise.all(this.readers);
    }
}

/** Polls `condition` until it holds, failing with `message` and the watcher's log after {@link TIMEOUT}. */
async function until(watcher: Watcher, condition: () => boolean, message: string): Promise<void> {
    const end = Date.now() + TIMEOUT;
    while (!condition()) {
        if (Date.now() > end) throw new Error(`Timed out waiting: ${message}\n--- log ---\n${watcher.log}`);
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
}

function readText(file: string): string | undefined {
    try {
        return Deno.readTextFileSync(file);
    } catch (_error) {
        return undefined;
    }
}

/**
 * Mod file source. Every version adds a unique `item_texture` key: `item_texture.json` is rebuilt after the mod file's
 * other output is written, so once the key appears the whole run has been applied.
 */
function modSource(syncKey: string, withEntity: boolean): string {
    return [
        `import * as netherite from "@coldiron/netherite/api";`,
        withEntity ? `netherite.MinecraftServerEntity.dummy("foo");` : "",
        `new netherite.MinecraftClientItemTexture({ texture_data: { "${syncKey}": { textures: "textures/${syncKey}" } } });`,
    ].join("\n");
}

Deno.test({
    name: "watch: mod output follows the priority and cleanup rules of a full build",
    // The watcher spawns the module daemon and esbuild, which outlive individual ops.
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const dir = prepareFixture("addon");
        const bp = path.join(dir, "dist", "Content", "behavior_packs", "fixture_bp");
        const rp = path.join(dir, "dist", "Content", "resource_packs", "fixture_rp");

        const projectEntity = path.join(dir, "src", "behavior_pack", "entities", "foo.json");
        const modFile = path.join(dir, "src", "behavior_pack", "foo.mod.ts");
        const distEntity = path.join(bp, "entities", "foo.json");
        const PROJECT_ENTITY = `{ "from": "project" }`;

        const textureKeys = () => Object.keys(JSON.parse(readText(path.join(rp, "textures", "item_texture.json")) ?? "{}").texture_data ?? {});
        const distEntityIs = (kind: "project" | "mod") => readText(distEntity)?.includes(kind === "project" ? `"project"` : "minecraft:entity") === true;

        const watcher = new Watcher(dir);

        /** Writes the mod file and waits until the run it triggers has been applied. */
        const writeMod = async (syncKey: string, withEntity: boolean) => {
            Deno.writeTextFileSync(modFile, modSource(syncKey, withEntity));
            await until(watcher, () => textureKeys().includes(syncKey), `"${syncKey}" in item_texture.json`);
        };

        try {
            await until(watcher, () => watcher.log.includes("Watching for changes..."), "the first build");

            await t.step("a mod file added while watching doesn't overwrite a project file", async () => {
                Deno.mkdirSync(path.dirname(projectEntity), { recursive: true });
                Deno.writeTextFileSync(projectEntity, PROJECT_ENTITY);
                await until(watcher, () => distEntityIs("project"), "the project entity in dist");

                await writeMod("first_key", true);
                assert(distEntityIs("project"), readText(distEntity));
            });

            await t.step("a merged file entry a mod file stops adding is removed", async () => {
                await writeMod("second_key", true);
                assertEquals(textureKeys().includes("first_key"), false);
            });

            await t.step("deleting the project file writes the mod file's output in its place", async () => {
                Deno.removeSync(projectEntity);
                await until(watcher, () => distEntityIs("mod"), "the mod entity in dist");
            });

            await t.step("dropping an output already deleted from dist is not an error", async () => {
                Deno.removeSync(distEntity);
                await writeMod("third_key", false);
                assertEquals(readText(distEntity), undefined);
                assert(!watcher.log.includes("ERROR"), watcher.log);
            });

            await t.step("a mod file that stops producing a path keeps the project file", async () => {
                Deno.writeTextFileSync(projectEntity, PROJECT_ENTITY);
                await until(watcher, () => distEntityIs("project"), "the project entity in dist");

                await writeMod("fourth_key", true);
                await writeMod("fifth_key", false);
                assert(distEntityIs("project"), readText(distEntity));
            });

            await t.step("deleting a mod file removes its merged file entries and keeps the project file", async () => {
                await writeMod("sixth_key", true);
                Deno.removeSync(modFile);
                await until(watcher, () => !textureKeys().includes("sixth_key"), `"sixth_key" removed from item_texture.json`);

                assert(distEntityIs("project"), readText(distEntity));
                // The fixture's own entries are untouched
                assert(textureKeys().includes("mod_item"), textureKeys().join(", "));
            });

            assert(!watcher.log.includes("ERROR"), watcher.log);
        } finally {
            await watcher.stop();
            await Deno.remove(dir, { recursive: true });
        }
    },
});
