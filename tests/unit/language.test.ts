import { assertEquals } from "@std/assert";
import * as path from "@std/path";
import { Config, Language } from "../../src/core/classes/index.ts";
import { useTestOptions, withTempCwd } from "../helpers/options.ts";

const PROJECT_TEXTS = "src/resource_pack/texts";
const MODULE_TEXTS = "src/modules/blocky/RP/texts";

/** Writes a lang file under the cwd and returns its absolute path, as the build and the watcher pass it. */
function writeLang(dir: string, contents: string, lang = "en_US"): string {
    const file = path.join(Deno.cwd(), dir, `${lang}.lang`);
    Deno.mkdirSync(path.dirname(file), { recursive: true });
    Deno.writeTextFileSync(file, contents);
    return file;
}

function ingest(dir: string): void {
    Language.ingestLangFiles(path.join(Deno.cwd(), dir));
}

/** The mod file keys `Module` uses: absolute paths inside `src`. */
function modFile(file: string): string {
    return path.join(Deno.cwd(), "src", file);
}

/** The lines of a built lang file, sorted. Duplicate keys show up as separate lines. */
function readLines(lang = "en_US"): string[] {
    return Deno.readTextFileSync(path.join(Config.Paths.rp.root, "texts", `${lang}.lang`)).split("\n").sort();
}

function languageTest(name: string, fn: () => void): void {
    Deno.test(name, async () => {
        useTestOptions();
        Language.endWatch();
        try {
            await withTempCwd(fn);
        } finally {
            Language.endWatch();
        }
    });
}

languageTest("Language keeps project entries over mod file entries", () => {
    writeLang(PROJECT_TEXTS, "item.a=Local A\nitem.b=Local B");

    Language.ingestLangData({ "item.a": "Mod", "item.mod": "Mod" }, modFile("a.mod.ts"), "all");
    Language.ingestLangData({ "item.b": "Mod" }, modFile("b.mod.ts"), ["en_US"]);
    ingest(PROJECT_TEXTS);
    Language.build();

    assertEquals(readLines(), ["item.a=Local A", "item.b=Local B", "item.mod=Mod"]);
});

languageTest("Language keeps project entries over mod file entries added later", () => {
    writeLang(PROJECT_TEXTS, "item.a=Local");
    ingest(PROJECT_TEXTS);
    Language.ingestLangData({ "item.a": "Mod" }, modFile("a.mod.ts"), "all");
    Language.build();

    assertEquals(readLines(), ["item.a=Local"]);
});

languageTest("Language treats a keyword and its resolved value as the same key", () => {
    writeLang(PROJECT_TEXTS, "item.test_proj:a=Local\nitem.$NAMESPACE:b=Local");
    Language.ingestLangData({ "item.$NAMESPACE:a": "Mod", "item.test_proj:b": "Mod" }, modFile("a.mod.ts"), "all");
    ingest(PROJECT_TEXTS);
    Language.build();

    assertEquals(readLines(), ["item.test_proj:a=Local", "item.test_proj:b=Local"]);
});

languageTest("Language keeps project files over module files added later", () => {
    writeLang(PROJECT_TEXTS, "item.a=Project");
    writeLang(MODULE_TEXTS, "item.a=Module\nitem.b=Module");
    ingest(PROJECT_TEXTS);
    ingest(MODULE_TEXTS);
    Language.build();

    assertEquals(readLines(), ["item.a=Project", "item.b=Module"]);
});

languageTest("Language lets project mod files override module files", () => {
    writeLang(MODULE_TEXTS, "item.a=Module\nitem.b=Module");
    Language.ingestLangData({ "item.a": "Module mod", "item.c": "Module mod" }, modFile("modules/blocky/a.mod.ts"), "all");
    Language.ingestLangData({ "item.a": "Project mod" }, modFile("a.mod.ts"), "all");
    ingest(MODULE_TEXTS);
    Language.build();

    assertEquals(readLines(), ["item.a=Project mod", "item.b=Module", "item.c=Module mod"]);
});

languageTest("Language uses the mod file's entry once the project's line is removed while watching", () => {
    const file = writeLang(PROJECT_TEXTS, "item.a=Local\nitem.b=Local");
    Language.ingestLangData({ "item.a": "Mod" }, modFile("a.mod.ts"), "all");
    ingest(PROJECT_TEXTS);
    Language.build();

    writeLang(PROJECT_TEXTS, "item.b=Local");
    Language.watch(file, "modify");

    assertEquals(readLines(), ["item.a=Mod", "item.b=Local"]);
});

languageTest("Language keeps values that contain =", () => {
    writeLang(PROJECT_TEXTS, "tip.math=1 + 1 = 2\ntip.url=https://example.com/?a=b&c=d\nno separator");
    ingest(PROJECT_TEXTS);
    Language.build();

    assertEquals(readLines(), ["tip.math=1 + 1 = 2", "tip.url=https://example.com/?a=b&c=d"]);
});
