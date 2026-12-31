import { assertEquals, assertThrows } from "@std/assert";
import * as path from "@std/path";
import { assertSafeNamespace, isSafeLangName, isStrictlyInside, resolveModuleOutput } from "../../src/core/utils/output_path.ts";

const dist = path.resolve("dist");
const roots = {
    BP: "./dist/Content/behavior_packs/test_bp/",
    RP: "./dist/Content/resource_packs/test_rp/",
};
const pathValue = path.join("studio", "pack");

function resolve(endpoint: unknown, value = pathValue): string {
    return resolveModuleOutput(endpoint, roots, value, dist);
}

Deno.test("resolveModuleOutput resolves endpoints inside their pack", () => {
    assertEquals(resolve("BP/items/x.json"), path.resolve(roots.BP, "items/x.json"));
    assertEquals(resolve("RP/textures/a/b.png"), path.resolve(roots.RP, "textures/a/b.png"));
    assertEquals(resolve("BP/loot_tables/$PATH/x.json"), path.resolve(roots.BP, "loot_tables/studio/pack/x.json"));
    assertEquals(resolve("BP\\items\\x.json"), path.resolve(roots.BP, "items/x.json"));
    // Staying inside the pack after a `..` is fine, and so is a name that only starts with dots.
    assertEquals(resolve("BP/items/../blocks/x.json"), path.resolve(roots.BP, "blocks/x.json"));
    assertEquals(resolve("BP/items/..x.json"), path.resolve(roots.BP, "items/..x.json"));
    // Only whole names are devices.
    assertEquals(resolve("BP/items/console.json"), path.resolve(roots.BP, "items/console.json"));
    assertEquals(resolve("BP/items/com10.json"), path.resolve(roots.BP, "items/com10.json"));
});

Deno.test("resolveModuleOutput rejects endpoints that escape their pack", () => {
    const invalid = [
        "BP/../../x",
        "BP/a/../../../x",
        "RP/../test_bp/x.json", // another pack
        "BP\\..\\..\\x",
        "BP/..",
        "BP/",
        "BP",
        "/etc/passwd",
        "BP//etc/passwd",
        "C:/Windows/x",
        "C:\\Windows\\x",
        "BP/C:/Windows/x",
        "BP/C:x",
        "BP/a:b",
        "BP/a\0b",
        // Windows device names, which open a device instead of a file.
        "BP/NUL",
        "BP/a/nul",
        "RP/con.json",
        "BP/COM1.txt",
        "BP/lpt9/x.json",
        "BP/CONOUT$",
        "BP/nul .txt",
        // Windows drops trailing dots and spaces, so these name another file or directory.
        "BP/a.json.",
        "BP/a.json ",
        "BP/a./b.json",
        "BP/.. /x.json",
        "BP/.../x.json",
        "BPx/y",
        "bp/x.json",
        "x/BP/y",
        "../BP/x",
        "",
        undefined,
        42,
    ];

    for (const endpoint of invalid) {
        assertThrows(() => resolve(endpoint), Error, undefined, JSON.stringify(endpoint));
    }
});

Deno.test("resolveModuleOutput rejects a $PATH that escapes the pack", () => {
    assertThrows(() => resolve("BP/$PATH/x.json", path.join("..", "..", "..", "..", "..")));
});

Deno.test("resolveModuleOutput keeps output inside dist even when a pack root is outside it", () => {
    assertThrows(() => resolveModuleOutput("BP/x.json", { BP: "./elsewhere/", RP: roots.RP }, pathValue, dist));
});

Deno.test("isStrictlyInside excludes the parent itself and its siblings", () => {
    assertEquals(isStrictlyInside("/a/b", "/a/b/c"), true);
    assertEquals(isStrictlyInside("/a/b", "/a/b"), false);
    assertEquals(isStrictlyInside("/a/b", "/a/bc"), false);
    assertEquals(isStrictlyInside("/a/b", "/a"), false);
});

Deno.test("assertSafeNamespace accepts namespaces and rejects path-forming ones", () => {
    for (const valid of ["studio_pack", "test", "my-studio_pack.v2", "a.._b"]) {
        assertSafeNamespace(valid);
    }
    for (const invalid of ["a_..", ".._b", "..", ".", "a/b", "a\\b", "a_../../x", "a:b", "", " a_b", undefined, 1]) {
        assertThrows(() => assertSafeNamespace(invalid), Error, undefined, JSON.stringify(invalid));
    }
});

Deno.test("isSafeLangName accepts language names only", () => {
    for (const valid of ["en_US", "zh_CN", "pt_BR"]) {
        assertEquals(isSafeLangName(valid), true, valid);
    }
    for (const invalid of ["../en_US", "en_US/../x", "en", "en_US.lang", "", "all", undefined]) {
        assertEquals(isSafeLangName(invalid), false, String(invalid));
    }
});
