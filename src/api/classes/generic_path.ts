/** Where a generic file is written: a path inside the behavior pack (`BP/...`) or the resource pack (`RP/...`). */
export type GenericPath = `BP/${string}` | `RP/${string}`;

/**
 * Files the build merges or generates after mod files run, in lower case. A generic file there would be overwritten or
 * deleted, so the class that contributes to the file has to be used instead.
 */
const RESERVED: Record<string, string> = {
    "bp/manifest.json": "use MinecraftServerManifest",
    "rp/manifest.json": "use MinecraftClientManifest",
    "bp/scripts/main.js": "it is bundled from src/behavior_pack/scripts/main.ts",
    "bp/item_catalog/crafting_item_catalog.json": "use MinecraftServerCraftingItemCatalog",
    "rp/blocks.json": "use MinecraftClientBlocks",
    "rp/sounds.json": "use MinecraftClientSounds",
    "rp/sounds/sound_definitions.json": "use MinecraftClientSoundDefinitions",
    "rp/materials/entity.material": "use MinecraftClientMaterial",
    "rp/textures/terrain_texture.json": "use MinecraftClientTerrainTexture",
    "rp/textures/item_texture.json": "use MinecraftClientItemTexture",
    "rp/textures/flipbook_textures.json": "use MinecraftClientFlipbookTextures",
    "rp/texts/languages.json": "it is generated from the .lang files",
};

/**
 * Checks the path of a generic file, so a mistake is reported where the file is created.
 *
 * This is not what keeps output inside the packs. Mod files can bypass anything in the API, so the build checks every
 * path again before writing (`resolveModuleOutput` in `core/utils/output_path.ts`).
 * @returns The path with forward slashes.
 * @throws If the path is outside `BP/` and `RP/`, has `.`, `..` or empty segments, or is a file the build generates.
 */
export function checkGenericPath(path: string): string {
    const normalized = String(path).replaceAll("\\", "/");
    const fail = (reason: string) => new Error(`Invalid path ${JSON.stringify(path)}: ${reason}.`);

    if (!/^(BP|RP)\//.test(normalized)) throw fail(`must start with "BP/" or "RP/"`);
    if (normalized.includes(":")) throw fail("must be a relative path inside the pack");
    if (normalized.split("/").some((segment) => segment === "" || segment === "." || segment === "..")) {
        throw fail(`must name a file, without ".", ".." or empty segments`);
    }

    // Windows paths are case-insensitive.
    const key = normalized.toLowerCase();
    if (Object.hasOwn(RESERVED, key)) throw fail(RESERVED[key]);
    if (/^rp\/texts\/[^/]+\.lang$/.test(key)) throw fail("use MinecraftClientLanguage");

    return normalized;
}
