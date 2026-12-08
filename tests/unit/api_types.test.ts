/**
 * Compile-time checks for API types that have no `Minecraft*` class (merged files such as `skins.json`). Classes are
 * covered by the `*.mod.ts` files in `tests/fixtures/types`, which `tests/integration/types.test.ts` type-checks and
 * builds. `@ts-expect-error` lines fail type-checking if the error they expect ever disappears.
 */
import { assertEquals } from "@std/assert";
import type { Skins } from "../../src/api/types/index.ts";

const skins = {
    serialize_name: "studio",
    localization_name: "studio",
    skins: [{ localization_name: "skin1", geometry: "geometry.humanoid.custom", texture: "skin1.png", type: "free" }],
} satisfies Skins;

Deno.test("composite file types accept real files", () => {
    assertEquals([skins].length, 1);
});
