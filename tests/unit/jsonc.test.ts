import { assertEquals } from "@std/assert";
import { JSONCParse } from "../../src/core/utils/fileIO.ts";

Deno.test("JSONCParse parses plain JSON", () => {
    assertEquals(JSONCParse(`{"a": 1, "b": [true]}`), { a: 1, b: [true] });
});

Deno.test("JSONCParse strips line comments", () => {
    const text = `{
    // leading comment
    "a": 1 // trailing comment
}`;
    assertEquals(JSONCParse(text), { a: 1 });
});

Deno.test("JSONCParse strips block comments", () => {
    const text = `{
    /* block
       comment */
    "a": /* inline */ 1
}`;
    assertEquals(JSONCParse(text), { a: 1 });
});

Deno.test("JSONCParse keeps '//' inside string values", () => {
    const text = `{
    "url": "https://example.com/path"
}`;
    assertEquals(JSONCParse(text), { url: "https://example.com/path" });
});
