import { assertEquals, assertThrows } from "@std/assert";
import { assertFormatVersion, isFormatVersion, toFormatVersion } from "../../src/core/utils/format_version.ts";

Deno.test("isFormatVersion accepts only <major>.<minor>.<patch>", () => {
    for (const valid of ["1.21.90", "1.21.100", "0.0.0"]) {
        assertEquals(isFormatVersion(valid), true, valid);
    }
    for (const invalid of ["1.26.60.5", "1.21", "1", "latest", "1.21.x", " 1.21.90", "1.21.90-beta", "", undefined, 1.21]) {
        assertEquals(isFormatVersion(invalid), false, String(invalid));
    }
});

Deno.test("assertFormatVersion suggests the three-part version for a four-part one", () => {
    assertFormatVersion("1.21.90");
    assertThrows(() => assertFormatVersion("1.26.60.5"), Error, `Remove the invalid entries: "1.26.60"`);
    assertThrows(() => assertFormatVersion("1.21"), Error, `Invalid format_version "1.21"`);
});

Deno.test("toFormatVersion drops the fourth part of Mojang's release version", () => {
    assertEquals(toFormatVersion("1.26.60.5"), "1.26.60");
    assertEquals(toFormatVersion("1.21.90"), "1.21.90");
    assertThrows(() => toFormatVersion("1.21"), Error, "Invalid format_version");
});
