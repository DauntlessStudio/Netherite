import { Config, type ProjectOptions } from "../../src/core/classes/index.ts";

/**
 * Project options used by tests that need {@link Config} to be populated.
 * `Config.Options` exits the process when unset, so call {@link useTestOptions} before touching it.
 */
export const TEST_OPTIONS: ProjectOptions = {
    type: "add-on",
    name: "Test Project",
    author: "Test Author",
    namespace: "test_proj",
    format_version: "1.21.90",
    uuid: "00000000-0000-4000-8000-000000000000",
    version: "1.0.0",
    environment: "development",
};

export function useTestOptions(overrides: Partial<ProjectOptions> = {}): ProjectOptions {
    const options = { ...TEST_OPTIONS, ...overrides } as ProjectOptions;
    Config.setOptions(options);
    return options;
}

/**
 * Runs `fn` with the process cwd set to a fresh temporary directory, then restores the cwd and removes the directory.
 */
export async function withTempCwd<T>(fn: (dir: string) => T | Promise<T>): Promise<T> {
    const previous = Deno.cwd();
    const dir = await Deno.makeTempDir({ prefix: "netherite_test_" });

    try {
        Deno.chdir(dir);
        return await fn(dir);
    } finally {
        Deno.chdir(previous);
        await Deno.remove(dir, { recursive: true });
    }
}
