import { assertEquals, assertNotEquals, assertThrows } from "@std/assert";
import { Config } from "../../src/core/classes/index.ts";
import { assertUUIDOverrides } from "../../src/core/utils/index.ts";
import { useTestOptions } from "../helpers/options.ts";

const BEHAVIOR = "8c3f1d2e-6b4a-4f7e-9d21-3a5b6c7d8e9f";

Deno.test("Config.getUUID returns the override for a category in uuids", async () => {
    useTestOptions();
    const derived = await Config.getUUID("behavior");
    const resource = await Config.getUUID("resource");

    useTestOptions({ uuids: { behavior: BEHAVIOR } });
    assertEquals(await Config.getUUID("behavior"), BEHAVIOR);
    assertNotEquals(derived, BEHAVIOR);
    // Categories left out are still derived from `uuid`.
    assertEquals(await Config.getUUID("resource"), resource);
});

Deno.test("assertUUIDOverrides accepts valid overrides and no overrides", () => {
    assertUUIDOverrides(undefined);
    assertUUIDOverrides({});
    assertUUIDOverrides({ behavior: BEHAVIOR, skin_pack: BEHAVIOR.toUpperCase() });
});

Deno.test("assertUUIDOverrides rejects unknown categories and invalid UUIDs", () => {
    assertThrows(() => assertUUIDOverrides({ behaviour: BEHAVIOR }), Error, `unknown category "behaviour"`);
    assertThrows(() => assertUUIDOverrides({ behavior: "not-a-uuid" }), Error, "Invalid uuids.behavior");
    assertThrows(() => assertUUIDOverrides({ behavior: 5 }), Error, "Invalid uuids.behavior");
    assertThrows(() => assertUUIDOverrides([BEHAVIOR]), Error, "expected an object");
});
