import * as path from "@std/path";
import { copyDirSync, JSONCParse } from "../../src/core/utils/fileIO.ts";

export const repoRoot = path.resolve(path.dirname(path.fromFileUrl(import.meta.url)), "..", "..");
const fixturesDir = path.join(repoRoot, "tests", "fixtures");

/**
 * Copies a fixture into a temporary directory and gives it a `deno.json` that resolves
 * `@coldiron/netherite/api` to this repository, plus the repo's own imports so its bare specifiers resolve.
 */
export function prepareFixture(name: string, extraImports: Record<string, string> = {}): string {
    const dir = Deno.makeTempDirSync({ prefix: `netherite_${name}_` });
    copyDirSync(path.join(fixturesDir, name), dir);

    const repoConfig = JSONCParse(Deno.readTextFileSync(path.join(repoRoot, "deno.json")));
    const denoJson = {
        imports: {
            ...repoConfig.imports,
            "@coldiron/netherite/api": path.toFileUrl(path.join(repoRoot, "src", "api", "api.ts")).href,
            "@minecraft/server": "npm:@minecraft/server@2.0.0",
            "@minecraft/server-ui": "npm:@minecraft/server-ui@2.0.0",
            ...extraImports,
        },
        exclude: ["dist"],
    };

    Deno.writeTextFileSync(path.join(dir, "deno.json"), JSON.stringify(denoJson, null, "\t"));
    return dir;
}
