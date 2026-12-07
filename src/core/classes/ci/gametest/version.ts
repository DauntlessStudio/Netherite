/**
 * Finds the Bedrock Dedicated Server (BDS) build and `@minecraft/server-gametest` version for a project.
 * Beta script modules only load on the game version they were published for, so both follow `format_version`.
 */

/** Lists the current BDS downloads. Used by minecraft.net's download page. */
export const BDS_LINKS_API = "https://net-secondary.web.minecraft-services.net/api/v1.0/download/links";

/** minecraft.net refuses requests without a browser-like user agent. */
export const DOWNLOAD_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36 Netherite",
};

export type BdsPlatform = "linux" | "windows";

export interface BdsBuild {
    /** Four-part version, such as `1.21.90.3`. */
    version: string;
    preview: boolean;
    platform: BdsPlatform;
    url: string;
}

export type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

export function currentPlatform(): BdsPlatform {
    if (Deno.build.os === "windows") return "windows";
    if (Deno.build.os === "linux" && Deno.build.arch === "x86_64") return "linux";
    throw new Error(`Bedrock Dedicated Server only runs on Windows and x86-64 Linux, not ${Deno.build.os} ${Deno.build.arch}.`);
}

export function bdsUrl(version: string, platform: BdsPlatform, preview: boolean = false): string {
    const folder = (platform === "linux" ? "bin-linux" : "bin-win") + (preview ? "-preview" : "");
    return `https://www.minecraft.net/bedrockdedicatedserver/${folder}/bedrock-server-${version}.zip`;
}

/** Reads the version out of a BDS download URL. */
export function versionFromUrl(url: string): string | undefined {
    return url.match(/bedrock-server-(\d+\.\d+\.\d+\.\d+)\.zip/)?.[1];
}

/** Compares dotted numeric versions. */
export function compareVersions(a: string, b: string): number {
    const pa = a.split(".").map(Number);
    const pb = b.split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
        if (diff !== 0) return diff;
    }
    return 0;
}

interface LinksResponse {
    result: { links: { downloadType: string; downloadUrl: string }[] };
}

/** The latest stable or preview build from the links API. */
export async function latestBuild(platform: BdsPlatform, preview: boolean, fetchFn: Fetch = fetch): Promise<BdsBuild | undefined> {
    const response = await fetchFn(BDS_LINKS_API, { headers: DOWNLOAD_HEADERS });
    if (!response.ok) throw new Error(`${BDS_LINKS_API} returned ${response.status}`);

    const json: LinksResponse = await response.json();
    const type = `serverBedrock${preview ? "Preview" : ""}${platform === "linux" ? "Linux" : "Windows"}`;
    const link = json.result.links.find((candidate) => candidate.downloadType === type);
    const version = link && versionFromUrl(link.downloadUrl);

    return link && version ? { version, preview, platform, url: link.downloadUrl } : undefined;
}

async function exists(url: string, fetchFn: Fetch): Promise<boolean> {
    try {
        const response = await fetchFn(url, { method: "HEAD", headers: DOWNLOAD_HEADERS });
        await response.body?.cancel();
        return response.ok;
    } catch (_error) {
        return false;
    }
}

/** How many build numbers are tried after a format_version, such as `1.21.90.0` to `1.21.90.40`. */
export const MAX_BUILD_NUMBER = 40;

/**
 * Resolves the BDS build to test against.
 * @param formatVersion The project's three-part `format_version`.
 * @param override `tests.bds_version` from the config: a four-part version, `latest` or `preview`.
 */
export async function resolveBdsBuild(formatVersion: string, override: string | undefined, platform: BdsPlatform, fetchFn: Fetch = fetch): Promise<BdsBuild> {
    if (override === "latest" || override === "preview") {
        const build = await latestBuild(platform, override === "preview", fetchFn);
        if (!build) throw new Error(`The download links API has no ${override} ${platform} server.`);
        return build;
    }

    if (override) {
        if (!/^\d+\.\d+\.\d+\.\d+$/.test(override)) {
            throw new Error(`Invalid tests.bds_version "${override}", expected a four-part version such as 1.21.90.3, "latest" or "preview".`);
        }

        for (const preview of [false, true]) {
            const url = bdsUrl(override, platform, preview);
            if (await exists(url, fetchFn)) return { version: override, preview, platform, url };
        }
        throw new Error(`No ${platform} Bedrock Dedicated Server ${override} was found on minecraft.net.`);
    }

    // The newest release usually matches, which saves probing.
    try {
        const latest = await latestBuild(platform, false, fetchFn);
        if (latest && latest.version.startsWith(formatVersion + ".")) return latest;
    } catch (_error) {
        // Fall back to probing
    }

    const candidates = Array.from({ length: MAX_BUILD_NUMBER + 1 }, (_, build) => `${formatVersion}.${build}`);
    const found = await Promise.all(candidates.map((version) => exists(bdsUrl(version, platform), fetchFn)));
    const version = candidates.filter((_, i) => found[i]).at(-1);

    if (!version) {
        throw new Error(
            `No Bedrock Dedicated Server build was found for format_version ${formatVersion}. ` +
            `Set tests.bds_version in netherite.config.ts to a four-part version, "latest" or "preview".`,
        );
    }

    return { version, preview: false, platform, url: bdsUrl(version, platform) };
}

/**
 * The game version a `@minecraft/*` beta npm version was published for, such as `1.21.90` for
 * `1.0.0-beta.1.21.90-stable`. Undefined for versions without one, such as `1.0.0-beta`.
 */
export function gameVersionOfModule(version: string): string | undefined {
    return version.match(/-beta\.(\d+\.\d+\.\d+)-(?:stable|preview)/)?.[1];
}

/**
 * Picks the `@minecraft/server-gametest` npm version whose typings match a format_version: the exact stable release,
 * or else the newest stable release before it.
 * @param versions Every published version.
 */
export function pickGametestVersion(formatVersion: string, versions: string[]): { version: string; exact: boolean } | undefined {
    const exact = `1.0.0-beta.${formatVersion}-stable`;
    if (versions.includes(exact)) return { version: exact, exact: true };

    const older = versions
        .filter((version) => version.endsWith("-stable"))
        .map((version) => ({ version, game: gameVersionOfModule(version) }))
        .filter((entry): entry is { version: string; game: string } => !!entry.game && compareVersions(entry.game, formatVersion) <= 0)
        .sort((a, b) => compareVersions(a.game, b.game));

    const best = older.at(-1);
    return best ? { version: best.version, exact: false } : undefined;
}

export interface NpmRelease {
    version: string;
    /** Publish time in milliseconds, when the registry lists it. */
    published?: number;
}

/** Fetches the published versions of an npm package, with their publish times. */
export async function npmReleases(name: string, fetchFn: Fetch = fetch): Promise<NpmRelease[]> {
    const response = await fetchFn(`https://registry.npmjs.org/${name}`);
    if (!response.ok) throw new Error(`npm returned ${response.status} for ${name}`);
    const json: { versions: Record<string, unknown>; time?: Record<string, string> } = await response.json();
    return Object.keys(json.versions).map((version) => {
        const published = Date.parse(json.time?.[version] ?? "");
        return Number.isNaN(published) ? { version } : { version, published };
    });
}

/** Deno's default minimum dependency age since Deno 2.9. */
export const DEFAULT_MIN_DEPENDENCY_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * How old a version of `specifier` must be before Deno installs it, from deno.json's `minimumDependencyAge`
 * (minutes, an ISO-8601 duration, a cutoff date, or `{ age, exclude }`). Unknown values count as Deno's default.
 * @see https://docs.deno.com/go/minimum-dependency-age
 */
export function minimumDependencyAgeMs(setting: unknown, specifier: string, now: number = Date.now()): number {
    if (setting === undefined || setting === null) return DEFAULT_MIN_DEPENDENCY_AGE_MS;
    if (typeof setting === "object") {
        const { age, exclude } = setting as { age?: unknown; exclude?: unknown };
        if (Array.isArray(exclude) && exclude.includes(specifier)) return 0;
        return minimumDependencyAgeMs(age, specifier, now);
    }
    if (typeof setting === "number") return Math.max(0, setting) * 60_000;
    if (typeof setting !== "string") return DEFAULT_MIN_DEPENDENCY_AGE_MS;

    if (/^\d+$/.test(setting)) return Number(setting) * 60_000;

    const duration = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(setting);
    if (duration && setting !== "P" && !setting.endsWith("T")) {
        const [, days, hours, minutes, seconds] = duration.map((part) => Number(part ?? 0));
        return (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000;
    }

    const cutoff = Date.parse(setting);
    return Number.isNaN(cutoff) ? DEFAULT_MIN_DEPENDENCY_AGE_MS : Math.max(0, now - cutoff);
}
