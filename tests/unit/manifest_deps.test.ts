import { assertEquals } from "@std/assert";
import { isNativeMinecraftModule, parseModuleVersion, parseScriptDependencies } from "../../src/core/utils/manifest_deps.ts";

Deno.test("parseModuleVersion handles stable, ranged and beta specifiers", () => {
    assertEquals(parseModuleVersion("npm:@minecraft/server@2.0.0"), "2.0.0");
    assertEquals(parseModuleVersion("npm:@minecraft/server@^2.0.0"), "2.0.0");
    assertEquals(parseModuleVersion("npm:@minecraft/server@~1.17.0"), "1.17.0");
    assertEquals(parseModuleVersion("npm:@minecraft/server@^2.1.0-beta.1.21.90-stable"), "2.1.0-beta");
    assertEquals(parseModuleVersion("npm:@minecraft/server-ui@2.0.0-rc.1.21.90-preview.20"), "2.0.0");
});

Deno.test("parseModuleVersion returns undefined without a version", () => {
    assertEquals(parseModuleVersion("npm:@minecraft/server"), undefined);
    assertEquals(parseModuleVersion("npm:@minecraft/server@latest"), undefined);
});

const imports = {
    "@std/path": "jsr:@std/path@^1.0.8",
    "@coldiron/netherite": "jsr:@coldiron/netherite@^1.2.2",
    "@minecraft/server": "npm:@minecraft/server@^2.0.0",
    "@minecraft/server-ui": "npm:@minecraft/server-ui@^2.0.0",
    "@minecraft/server-gametest": "npm:@minecraft/server-gametest@1.0.0-beta.1.21.90-stable",
    "@minecraft/debug-utilities": "npm:@minecraft/debug-utilities@1.0.0-beta.1.21.90-stable",
    "@minecraft/math": "npm:@minecraft/math@^2.2.0",
    "@minecraft/vanilla-data": "npm:@minecraft/vanilla-data@^1.21.90",
    "@minecraft/gameplay-utilities": "npm:@minecraft/gameplay-utilities@^1.0.0",
    "@minecraft/server/": "npm:/@minecraft/server@^2.0.0/",
};

Deno.test("parseScriptDependencies skips beta modules without the flag", () => {
    const result = parseScriptDependencies(imports, { beta: false });

    assertEquals(result.dependencies, [
        { module_name: "@minecraft/server", version: "2.0.0" },
        { module_name: "@minecraft/server-ui", version: "2.0.0" },
    ]);
    assertEquals(result.skipped.map((dep) => dep.module_name), ["@minecraft/server-gametest", "@minecraft/debug-utilities"]);
    assertEquals(result.errors, []);
});

Deno.test("parseScriptDependencies includes beta modules with the flag", () => {
    const result = parseScriptDependencies(imports, { beta: true });

    assertEquals(result.dependencies.map((dep) => `${dep.module_name}@${dep.version}`), [
        "@minecraft/server@2.0.0",
        "@minecraft/server-ui@2.0.0",
        "@minecraft/server-gametest@1.0.0-beta",
        "@minecraft/debug-utilities@1.0.0-beta",
    ]);
    assertEquals(result.skipped, []);
});

Deno.test("parseScriptDependencies ignores non-native @minecraft libraries and subpath keys", () => {
    const names = parseScriptDependencies(imports, { beta: true }).dependencies.map((dep) => dep.module_name);

    assertEquals(names.includes("@minecraft/math"), false);
    assertEquals(names.includes("@minecraft/vanilla-data"), false);
    assertEquals(names.includes("@minecraft/gameplay-utilities"), false);
    assertEquals(names.includes("@minecraft/server/"), false);
});

Deno.test("parseScriptDependencies reports unparseable versions", () => {
    const result = parseScriptDependencies({ "@minecraft/server": "npm:@minecraft/server@latest" }, { beta: false });

    assertEquals(result.dependencies, []);
    assertEquals(result.errors.length, 1);
});

Deno.test("parseScriptDependencies handles a missing import map", () => {
    assertEquals(parseScriptDependencies(undefined, { beta: false }), { dependencies: [], skipped: [], errors: [] });
});

Deno.test("isNativeMinecraftModule keeps game modules external and bundles libraries", () => {
    assertEquals(isNativeMinecraftModule("@minecraft/server"), true);
    assertEquals(isNativeMinecraftModule("@minecraft/server-ui"), true);
    assertEquals(isNativeMinecraftModule("@minecraft/server/sub"), true);
    assertEquals(isNativeMinecraftModule("@minecraft/math"), false);
    assertEquals(isNativeMinecraftModule("@minecraft/math/vector3"), false);
    assertEquals(isNativeMinecraftModule("@minecraft/math@2.4.1"), false);
    assertEquals(isNativeMinecraftModule("@minecraft/vanilla-data@1.26.70/lib/index.js"), false);
    assertEquals(isNativeMinecraftModule("@minecraft/server@2.0.0"), true);
    assertEquals(isNativeMinecraftModule("@minecraft/vanilla-data"), false);
    assertEquals(isNativeMinecraftModule("@minecraft/gameplay-utilities"), false);
    assertEquals(isNativeMinecraftModule("@std/path"), false);
    assertEquals(isNativeMinecraftModule("@minecraft"), false);
});
