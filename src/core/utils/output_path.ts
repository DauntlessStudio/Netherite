import * as path from "@std/path";

/**
 * Output from `*.mod.ts` files is produced in the sandboxed module daemon, but written (and later deleted) by the
 * build process, which can write anywhere. Everything a mod file returns is untrusted, so the paths derived from it
 * are checked here before anything touches the disk.
 */

/**
 * Resolves the endpoint of a mod file's output to an absolute path inside a pack.
 * @param endpoint The endpoint the writeable returned, such as `BP/items/sword.json`. Must start with `BP/` or `RP/`.
 * @param roots The behavior and resource pack roots.
 * @param pathValue What `$PATH` is replaced with.
 * @param distRoot The `dist` directory, which every output must also stay inside.
 * @returns The absolute output path.
 * @throws If the endpoint is malformed or resolves outside its pack.
 */
export function resolveModuleOutput(endpoint: unknown, roots: { BP: string; RP: string }, pathValue: string, distRoot: string): string {
    if (typeof endpoint !== "string") throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: expected a string.`);
    if (endpoint.includes("\0")) throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: contains a null character.`);

    const match = /^(BP|RP)\/(.*)$/s.exec(endpoint.replaceAll("\\", "/"));
    if (!match) throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: must start with "BP/" or "RP/".`);

    const root = path.resolve(roots[match[1] as "BP" | "RP"]);
    const rest = match[2].replaceAll("$PATH", pathValue.replaceAll("\\", "/"));

    // A colon is a drive (`C:x`) or an NTFS alternate data stream (`file:stream`) on Windows.
    if (rest.startsWith("/") || rest.includes(":") || path.isAbsolute(rest)) {
        throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: must be a relative path inside the pack.`);
    }

    for (const segment of rest.split("/")) {
        if (isUnsafeSegment(segment)) {
            throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: ${JSON.stringify(segment)} is not a safe file name on Windows.`);
        }
    }

    // A lexical check: the pack roots may be junctions into Minecraft's development pack folders, which realpath
    // would follow. Mod output only supplies file contents, so it cannot create links of its own.
    const resolved = path.resolve(root, rest);
    if (!isStrictlyInside(root, resolved) || !isStrictlyInside(path.resolve(distRoot), resolved)) {
        throw new Error(`Invalid output endpoint ${JSON.stringify(endpoint)}: resolves to "${resolved}", outside the pack.`);
    }

    return resolved;
}

/**
 * Whether Windows would open something other than the file a path segment names. A device name such as `NUL` or `COM1`,
 * with or without an extension, opens the device instead of a file in the pack. A trailing dot or space is dropped, so
 * `a.json.` would write over `a.json` without matching the paths recorded for it. Rejected on every platform, because
 * packs are shared between them.
 */
function isUnsafeSegment(segment: string): boolean {
    if (segment === "" || segment === "." || segment === "..") return false;
    return /[. ]$/.test(segment) || /^(con|prn|aux|nul|conin\$|conout\$|com[0-9\u00b9\u00b2\u00b3]|lpt[0-9\u00b9\u00b2\u00b3]) *(\.|$)/i.test(segment);
}

/**
 * Whether `child` is inside `parent`, and is not `parent` itself.
 */
export function isStrictlyInside(parent: string, child: string): boolean {
    const relative = path.relative(path.resolve(parent), path.resolve(child));
    return relative !== "" &&
        relative !== ".." &&
        !relative.startsWith("../") &&
        !relative.startsWith("..\\") &&
        !path.isAbsolute(relative);
}

/**
 * Throws unless the namespace is safe to use in directory names. The namespace, and the studio and pack names
 * split from it, become part of the pack roots, `$PATH` and the junctions into the Minecraft directory.
 */
export function assertSafeNamespace(value: unknown): asserts value is string {
    const valid = typeof value === "string" &&
        /^[A-Za-z0-9_.-]+$/.test(value) &&
        !value.split("_").some((part) => part === "." || part === "..");

    if (!valid) {
        throw new Error(`Invalid namespace ${JSON.stringify(value)}: use only letters, numbers, "_", "." and "-", such as studio_pack.`);
    }
}

/**
 * Whether a language name is safe to use as a `.lang` file name, such as `en_US`.
 */
export function isSafeLangName(value: unknown): value is string {
    return typeof value === "string" && /^[A-Za-z]{2,3}_[A-Za-z0-9]{2,4}$/.test(value);
}
