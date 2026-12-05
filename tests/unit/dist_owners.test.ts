import { assertEquals } from "@std/assert";
import * as path from "@std/path";
import { DistOwners, removeIfExists } from "../../src/core/utils/index.ts";
import { withTempCwd } from "../helpers/options.ts";

Deno.test("DistOwners tracks the sources of each dist path", () => {
    DistOwners.clear();
    const dest = path.resolve("dist/BP/entities/foo.json");

    DistOwners.add(dest, "src/modules/m/bp/entities/foo.json");
    DistOwners.add(dest, "src/behavior_pack/entities/foo.json");
    assertEquals(DistOwners.has(dest), true);
    assertEquals(DistOwners.sources(dest).length, 2);

    DistOwners.delete(dest, "src/behavior_pack/entities/foo.json");
    assertEquals(DistOwners.sources(dest), [path.resolve("src/modules/m/bp/entities/foo.json")]);

    DistOwners.delete(dest, "src/modules/m/bp/entities/foo.json");
    assertEquals(DistOwners.has(dest), false);
});

Deno.test("DistOwners lists paths under a directory as written", () => {
    DistOwners.clear();
    const inside = path.resolve("dist/BP/Entities/foo.json");
    DistOwners.add(inside, "src/behavior_pack/Entities/foo.json");
    DistOwners.add(path.resolve("dist/BP/entities_other/bar.json"), "src/behavior_pack/entities_other/bar.json");

    assertEquals(DistOwners.pathsUnder(path.resolve("dist/BP/Entities")), [inside]);
    if (Deno.build.os === "windows") {
        assertEquals(DistOwners.has(inside.toLowerCase()), true);
        assertEquals(DistOwners.pathsUnder(path.resolve("dist/bp/entities")), [inside]);
    }
    DistOwners.clear();
});

Deno.test("removeIfExists ignores a missing path", async () => {
    await withTempCwd((dir) => {
        const file = path.join(dir, "gone.json");
        assertEquals(removeIfExists(file), false);

        Deno.writeTextFileSync(file, "{}");
        assertEquals(removeIfExists(file), true);
        assertEquals(removeIfExists(file), false);
    });
});
