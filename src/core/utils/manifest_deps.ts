/**
 * `@minecraft/*` packages on npm that are libraries bundled into the script, not native modules the game provides.
 * They must never be listed as manifest dependencies.
 */
export const NON_NATIVE_MINECRAFT_PACKAGES: readonly string[] = [
    "@minecraft/math",
    "@minecraft/vanilla-data",
    "@minecraft/gameplay-utilities",
    "@minecraft/core-build-tasks",
    "@minecraft/creator-tools",
];

/**
 * Whether an import specifier refers to a native `@minecraft/*` script module that the game provides at runtime,
 * as opposed to a library in {@link NON_NATIVE_MINECRAFT_PACKAGES} that must be bundled into the script.
 * Subpaths such as `@minecraft/math/vector3` and versioned specifiers such as `@minecraft/math@2.4.1` (which the Deno
 * loader resolves import map entries to) are judged by their package name.
 */
export function isNativeMinecraftModule(specifier: string): boolean {
    const name = specifier.match(/^@minecraft\/[^/@]+/)?.[0];
    return name !== undefined && !NON_NATIVE_MINECRAFT_PACKAGES.includes(name);
}

export interface ScriptDependency {
    module_name: string;
    version: string;
}

export interface SkippedScriptDependency extends ScriptDependency {
    reason: "beta";
}

export interface ScriptDependencyResult {
    dependencies: ScriptDependency[];
    skipped: SkippedScriptDependency[];
    errors: string[];
}

/**
 * Parses the `@minecraft/*` native script modules out of a `deno.json` import map.
 * @param imports The `imports` object from `deno.json`.
 * @param options.beta When false, modules with a `-beta` version are skipped instead of returned.
 * @returns The dependencies to put in the manifest, the beta modules that were skipped, and unparseable entries.
 */
export function parseScriptDependencies(imports: Record<string, string> | undefined, options: { beta: boolean }): ScriptDependencyResult {
    const result: ScriptDependencyResult = { dependencies: [], skipped: [], errors: [] };

    for (const [key, value] of Object.entries(imports ?? {})) {
        // Only bare package names; skip subpath mappings such as "@minecraft/server/".
        if (!/^@minecraft\/[a-z0-9-]+$/.test(key)) continue;
        if (!isNativeMinecraftModule(key)) continue;

        const version = parseModuleVersion(value);

        if (!version) {
            result.errors.push(`Could not parse a version for ${key} from "${value}" in deno.json`);
            continue;
        }

        if (version.endsWith("-beta") && !options.beta) {
            result.skipped.push({ module_name: key, version, reason: "beta" });
            continue;
        }

        result.dependencies.push({ module_name: key, version });
    }

    return result;
}

/**
 * Converts an import specifier version into the manifest's module version.
 * `npm:@minecraft/server@^2.1.0-beta.1.21.90-stable` becomes `2.1.0-beta`, `npm:@minecraft/server@2.0.0` becomes `2.0.0`.
 */
export function parseModuleVersion(specifier: string): string | undefined {
    const versionPart = specifier.slice(specifier.lastIndexOf("@") + 1);
    const match = versionPart.match(/^[\^~>=v]*(\d+\.\d+\.\d+)(-beta)?/);
    if (!match) return undefined;

    return match[1] + (match[2] ?? "");
}
