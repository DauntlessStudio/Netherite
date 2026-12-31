import { assertEquals, assertThrows } from "@std/assert";
import { checkGenericPath } from "../../src/api/classes/generic_path.ts";
import { MinecraftGenericJSON } from "../../src/api/classes/generic_json.ts";
import { MinecraftGenericText } from "../../src/api/classes/generic_text.ts";
import type { GenericPath } from "../../src/api/classes/generic_path.ts";
import { composites } from "../../src/core/classes/index.ts";
import { Config } from "../../src/core/classes/config.ts";
import { useTestOptions } from "../helpers/options.ts";

Deno.test("checkGenericPath accepts files inside the packs", () => {
    assertEquals(checkGenericPath("BP/functions/a.mcfunction"), "BP/functions/a.mcfunction");
    assertEquals(checkGenericPath("RP\\ui\\a.json"), "RP/ui/a.json");
    assertEquals(checkGenericPath("BP/texts/en_US.lang"), "BP/texts/en_US.lang");
});

Deno.test("generic files reject paths outside the packs", () => {
    for (const invalid of ["../x.json", "x.json", "SKINS/x.json", "bp/x.json", "/BP/x.json", "C:/x.json", "BP/C:/x.json", "BP/../x.json", "BP/a/../../x.json", "BP\\..\\x.json", "BP//x.json", "BP/", "BP", "", "item_texture", "language"]) {
        assertThrows(() => new MinecraftGenericJSON(invalid as GenericPath, {}), Error, "Invalid path", invalid);
        assertThrows(() => new MinecraftGenericText(invalid as GenericPath, ""), Error, "Invalid path", invalid);
    }
});

Deno.test("generic files reject files the build generates", () => {
    for (const reserved of ["BP/manifest.json", "RP/Manifest.json", "BP/scripts/main.js", "RP/texts/en_US.lang", "RP/texts/languages.json"]) {
        assertThrows(() => checkGenericPath(reserved), Error, "Invalid path", reserved);
    }
});

Deno.test("every merged file in the packs is reserved", () => {
    useTestOptions();

    for (const [key, composite] of Object.entries(composites)) {
        const out = composite.OutPath.replace(Config.Paths.bp.root, "BP/").replace(Config.Paths.rp.root, "RP/").replaceAll("\\", "/").replaceAll("//", "/");
        if (key === "skins") continue; // Not in either pack
        assertThrows(() => checkGenericPath(out), Error, "use Minecraft", out);
    }
});

Deno.test("generic JSON does not merge a list and an object", () => {
    assertThrows(() => new MinecraftGenericJSON("RP/ui/a.json", ["a"]).modify({} as string[]), Error, "can't be merged");
});
