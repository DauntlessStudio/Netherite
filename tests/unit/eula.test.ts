import { assertEquals, assertStringIncludes } from "@std/assert";
import * as path from "@std/path";
import { acceptEulaInConfig, EULA_ENV, eulaSource, saveEulaAcceptance } from "../../src/core/classes/ci/gametest/eula.ts";
import { withTempCwd } from "../helpers/options.ts";

const config = (body: string) => `import * as netherite from "@coldiron/netherite/api";\n\nnetherite.config({\n${body}});\n`;

/** Runs the config source and returns what netherite.config received. */
function evaluate(source: string): Record<string, unknown> {
    let received: Record<string, unknown> = {};
    const body = source.replace(/^import .*$/m, "");
    new Function("netherite", body)({ config: (options: Record<string, unknown>) => { received = options; } });
    return received;
}

Deno.test("acceptEulaInConfig adds a tests block as the last property", () => {
    const updated = acceptEulaInConfig(config(`    name: "Demo",\n    uuid: "x"\n`))!;
    assertEquals(evaluate(updated), { name: "Demo", uuid: "x", tests: { accept_eula: true } });
    assertStringIncludes(updated, "    tests: {\n        // You agree to the Minecraft EULA (https://www.minecraft.net/eula)");
    assertEquals(acceptEulaInConfig(updated), undefined);
});

Deno.test("acceptEulaInConfig adds to an existing tests block and flips false", () => {
    const existing = acceptEulaInConfig(config(`    name: "Demo",\n    tests: {\n        tags: ["smoke"],\n    },\n`))!;
    assertEquals(evaluate(existing), { name: "Demo", tests: { accept_eula: true, tags: ["smoke"] } });

    const empty = acceptEulaInConfig(config(`    tests: {},\n`))!;
    assertEquals(evaluate(empty), { tests: { accept_eula: true } });

    const off = acceptEulaInConfig(config(`    tests: { accept_eula: false },\n`))!;
    assertEquals(evaluate(off), { tests: { accept_eula: true } });
});

Deno.test("acceptEulaInConfig gives up without a config call", () => {
    assertEquals(acceptEulaInConfig(`export default {};`), null);
});

Deno.test("saveEulaAcceptance writes netherite.config.ts and reports a missing file", async () => {
    await withTempCwd((dir) => {
        assertEquals(saveEulaAcceptance(dir), false);
        Deno.writeTextFileSync(path.join(dir, "netherite.config.ts"), config(`    name: "Demo",\n`));
        assertEquals(saveEulaAcceptance(dir), true);
        assertEquals(evaluate(Deno.readTextFileSync(path.join(dir, "netherite.config.ts"))).tests, { accept_eula: true });
    });
});

Deno.test("eulaSource prefers the flag, then the environment, then the config, and never defaults to agreeing", () => {
    const previous = Deno.env.get(EULA_ENV);
    try {
        Deno.env.delete(EULA_ENV);
        assertEquals(eulaSource(), undefined);
        assertEquals(eulaSource(false, false), undefined);
        assertEquals(eulaSource(undefined, true), "config");
        assertEquals(eulaSource(true, true), "flag");

        Deno.env.set(EULA_ENV, "TRUE");
        assertEquals(eulaSource(undefined, true), "env");
        Deno.env.set(EULA_ENV, "false");
        assertEquals(eulaSource(), undefined);
    } finally {
        if (previous === undefined) Deno.env.delete(EULA_ENV);
        else Deno.env.set(EULA_ENV, previous);
    }
});

Deno.test("init only asks about the EULA when it already prompts for project options", async () => {
    const { needsPrompt } = await import("../../src/cli/commands/init.ts");
    const options = { name: "T", author: "A", namespace: "t", format_version: "latest", type: "add-on" as const, vibrant_visuals: false, ci: true };
    const args = (overrides: Record<string, unknown>) => ({ arguments: [], options: { ...options, ...overrides } });

    assertEquals(needsPrompt(args({})), false);
    assertEquals(needsPrompt(args({ type: "world", skinpack: true })), false);
    assertEquals(needsPrompt(args({ type: "world" })), true);
    assertEquals(needsPrompt(args({ name: undefined })), true);
    assertEquals(needsPrompt(args({ vibrant_visuals: undefined })), true);
});
