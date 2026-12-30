/** The manifest UUIDs Netherite generates, each derived from the project's `uuid` unless overridden in `uuids`. */
export const UUID_CATEGORIES = ["behavior", "data", "script", "resource", "resources", "world", "world_template", "skin", "skin_pack"] as const;
export type UUIDCategory = typeof UUID_CATEGORIES[number];

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Checks the `uuids` option of `netherite.config.ts`: an object whose keys are UUID categories and whose values are
 * UUIDs.
 */
export function assertUUIDOverrides(value: unknown): asserts value is Partial<Record<UUIDCategory, string>> | undefined {
    if (value === undefined) return;

    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error(`Invalid uuids: expected an object such as { behavior: "<uuid>" }.`);
    }

    for (const [category, uuid] of Object.entries(value)) {
        if (!(UUID_CATEGORIES as readonly string[]).includes(category)) {
            throw new Error(`Invalid uuids: unknown category "${category}", expected one of ${UUID_CATEGORIES.join(", ")}.`);
        }
        if (typeof uuid !== "string" || !UUID_PATTERN.test(uuid)) {
            throw new Error(`Invalid uuids.${category} ${JSON.stringify(uuid)}: expected a UUID such as 8c3f1d2e-6b4a-4f7e-9d21-3a5b6c7d8e9f.`);
        }
    }
}
