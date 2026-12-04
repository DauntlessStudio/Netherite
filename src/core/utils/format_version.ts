/**
 * A project's `format_version`: exactly `<major>.<minor>.<patch>`, such as `1.21.90`.
 * It is written into files through `$FORMATVERSION`, and Minecraft does not parse a four-part version there.
 */
const FORMAT_VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

/**
 * Whether a value is a three-part `<major>.<minor>.<patch>` version, such as `1.21.90`.
 */
export function isFormatVersion(value: unknown): value is string {
    return typeof value === "string" && FORMAT_VERSION_PATTERN.test(value);
}

/**
 * Throws unless the value is a three-part `<major>.<minor>.<patch>` version.
 */
export function assertFormatVersion(value: unknown): asserts value is string {
    if (isFormatVersion(value)) return;

    const fourPart = typeof value === "string" && /^\d+\.\d+\.\d+\.\d+$/.test(value);
    const hint = fourPart ? ` Remove the fourth number: "${toFormatVersion(value as string)}".` : "";
    throw new Error(`Invalid format_version "${value}", expected <major>.<minor>.<patch> such as 1.21.90.${hint}`);
}

/**
 * Keeps the first three parts of a version, so Mojang's four-part release versions (`1.26.60.5`) become a
 * `format_version` (`1.26.60`).
 */
export function toFormatVersion(version: string): string {
    const formatted = version.trim().split(".").slice(0, 3).join(".");
    assertFormatVersion(formatted);
    return formatted;
}
