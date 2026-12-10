import * as path from "@std/path";

export const EULA_URL = "https://www.minecraft.net/eula";
export const PRIVACY_URL = "https://privacy.microsoft.com/privacystatement";
export const EULA_ENV = "MINECRAFT_EULA_ACCEPTED";
export const CONFIG_FILE = "netherite.config.ts";

/** Where the acceptance came from, or undefined when the user has not agreed. */
export type EulaSource = "flag" | "env" | "config";

/**
 * Whether the user agreed to the Minecraft EULA, which downloading and running Bedrock Dedicated Server requires.
 * In order: the `--accept-eula` flag, the `MINECRAFT_EULA_ACCEPTED` environment variable, then `tests.accept_eula`.
 * Nothing here defaults to agreeing: each source is something the user set.
 */
export function eulaSource(flag?: boolean, config?: boolean): EulaSource | undefined {
    if (flag === true) return "flag";
    if (Deno.env.get(EULA_ENV)?.toLowerCase() === "true") return "env";
    if (config === true) return "config";
    return undefined;
}

/** The comment written above `accept_eula`, so the config records what setting it means. */
const ACCEPT_COMMENT = `// You agree to the Minecraft EULA (${EULA_URL}) for every GameTest run of this project, including CI.`;

/**
 * Sets `tests.accept_eula: true` in the source of netherite.config.ts.
 * @returns The new source, undefined when it is already set, or null when the config call can't be found.
 */
export function acceptEulaInConfig(source: string): string | undefined | null {
    if (/\baccept_eula\s*:\s*true\b/.test(source)) return undefined;

    const explicitFalse = /\baccept_eula\s*:\s*false\b/;
    if (explicitFalse.test(source)) return source.replace(explicitFalse, "accept_eula: true");

    const emptyTests = /\btests\s*:\s*\{\s*\}/;
    if (emptyTests.test(source)) {
        return source.replace(emptyTests, () => {
            const indent = lineIndent(source, source.search(emptyTests));
            return `tests: {\n${indent}    ${ACCEPT_COMMENT}\n${indent}    accept_eula: true,\n${indent}}`;
        });
    }

    const tests = /\btests\s*:\s*\{/.exec(source);
    if (tests) {
        const indent = lineIndent(source, tests.index) + "    ";
        const at = tests.index + tests[0].length;
        return `${source.slice(0, at)}\n${indent}${ACCEPT_COMMENT}\n${indent}accept_eula: true,${source.slice(at)}`;
    }

    // Add a tests block as the last property of netherite.config({...}).
    const call = /\bconfig\s*\(\s*\{/.exec(source);
    if (!call) return null;
    const close = source.lastIndexOf("})");
    if (close < call.index) return null;

    const before = source.slice(0, close).replace(/\s*$/, "");
    const indent = lineIndent(source, call.index) + "    ";
    const comma = before.endsWith(",") || before.endsWith("{") ? "" : ",";
    const block = `\n${indent}tests: {\n${indent}    ${ACCEPT_COMMENT}\n${indent}    accept_eula: true,\n${indent}},\n`;
    return `${before}${comma}${block}${source.slice(close)}`;
}

/**
 * Records the user's acceptance in the project's netherite.config.ts.
 * @returns false when the file can't be updated, so the caller can tell the user to add it themselves.
 */
export function saveEulaAcceptance(projectDir: string = Deno.cwd()): boolean {
    const file = path.join(projectDir, CONFIG_FILE);
    let source: string;
    try {
        source = Deno.readTextFileSync(file);
    } catch (_error) {
        return false;
    }

    const updated = acceptEulaInConfig(source);
    if (updated === null) return false;
    if (updated !== undefined) Deno.writeTextFileSync(file, updated);
    return true;
}

function lineIndent(source: string, index: number): string {
    const start = source.lastIndexOf("\n", index) + 1;
    return /^[ \t]*/.exec(source.slice(start))![0];
}
