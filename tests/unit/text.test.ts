import { assertEquals } from "@std/assert";
import { capitalize, formatText, keywordReplacer } from "../../src/core/utils/text.ts";
import { TEST_OPTIONS } from "../helpers/options.ts";

Deno.test("keywordReplacer replaces every project keyword", () => {
    const input = "$NAMESPACE|$NAME|$AUTHOR|$VERSION|$FORMATVERSION|$ENVIRONMENT|$PATH";
    const output = keywordReplacer(input, TEST_OPTIONS);

    assertEquals(output, "test_proj|Test Project|Test Author|1.0.0|1.21.90|development|test/proj");
});

Deno.test("keywordReplacer replaces all occurrences", () => {
    assertEquals(keywordReplacer("$NAMESPACE:a $NAMESPACE:b", TEST_OPTIONS), "test_proj:a test_proj:b");
});

Deno.test("keywordReplacer does not let $NAME consume $NAMESPACE", () => {
    assertEquals(keywordReplacer("$NAMESPACE", TEST_OPTIONS), "test_proj");
});

Deno.test("keywordReplacer $PATH only splits the first underscore", () => {
    const options = { ...TEST_OPTIONS, namespace: "studio_pack_extra" };
    assertEquals(keywordReplacer("$PATH", options), "studio/pack_extra");
});

Deno.test("keywordReplacer leaves text without keywords unchanged", () => {
    assertEquals(keywordReplacer("minecraft:stone", TEST_OPTIONS), "minecraft:stone");
});

Deno.test("capitalize uppercases only the first character", () => {
    assertEquals(capitalize("hello world"), "Hello world");
    assertEquals(capitalize(""), "");
});

Deno.test("formatText title-cases and replaces separators", () => {
    assertEquals(formatText("  iron_SWORD  ", [/_/g]), "Iron Sword");
});

Deno.test("keywordReplacer replaces $BETA from the build context", () => {
    assertEquals(keywordReplacer("beta=$BETA", TEST_OPTIONS), "beta=false");
    assertEquals(keywordReplacer("beta=$BETA", TEST_OPTIONS, { beta: true }), "beta=true");
});
