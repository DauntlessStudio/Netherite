import { assertEquals, assertThrows } from "@std/assert";
import * as path from "@std/path";
import { SchemaBundler, type SchemaPatch, toPascalCase } from "../../scripts/schemas/bundle.ts";
import { withTempCwd } from "../helpers/options.ts";

/** Writes `files` (relative path → schema) into the cwd and bundles `root`. */
function bundle(files: Record<string, unknown>, root: string, overrides: Record<string, string> = {}, patches: SchemaPatch[] = []) {
    for (const [file, schema] of Object.entries(files)) {
        Deno.mkdirSync(path.dirname(file), { recursive: true });
        Deno.writeTextFileSync(file, typeof schema === "string" ? schema : JSON.stringify(schema));
    }
    return new SchemaBundler(Deno.cwd(), overrides, patches).bundle(root, "Root");
}

Deno.test("SchemaBundler places a file referenced from many places in definitions once", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "molang/number.json": { title: "Molang Number", anyOf: [{ type: "string" }, { type: "number" }] },
            "root.json": {
                type: "object",
                properties: {
                    a: { $ref: "./molang/number.json" },
                    b: { $ref: "molang/number.json" },
                    nested: { type: "object", properties: { c: { $ref: "./molang/number.json" } } },
                },
            },
        }, "root.json");

        assertEquals(Object.keys(result.definitions), ["MolangNumber"]);
        assertEquals(result.properties.a, { $ref: "#/definitions/MolangNumber" });
        assertEquals(result.properties.nested.properties.c, { $ref: "#/definitions/MolangNumber" });
    });
});

Deno.test("SchemaBundler resolves in-file definition refs lazily and drops unused ones", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "object",
                definitions: { used: { title: "Used", type: "object" }, unused: { type: "string" } },
                properties: { a: { $ref: "#/definitions/used" } },
            },
        }, "root.json");

        assertEquals(Object.keys(result.definitions), ["Used"]);
        assertEquals(result.properties.a, { $ref: "#/definitions/Used" });
    });
});

Deno.test("SchemaBundler turns if/then branches into an anyOf union", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "v1.json": { title: "V1", type: "object" },
            "v2.json": { title: "V2", type: "object" },
            "root.json": {
                allOf: [
                    { if: { properties: { format_version: { const: 1 } } }, then: { $ref: "./v1.json" } },
                    { if: { properties: { format_version: { const: 2 } } }, then: { $ref: "./v2.json" } },
                ],
            },
        }, "root.json");

        assertEquals(result.allOf, undefined);
        assertEquals(result.anyOf, [{ $ref: "#/definitions/V1" }, { $ref: "#/definitions/V2" }]);
    });
});

Deno.test("SchemaBundler collapses validation-only branches on primitives", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "object",
                properties: {
                    version: { type: "string", oneOf: [{ pattern: "^\\d+$" }, { const: "beta" }] },
                    mode: { type: "string", oneOf: [{ const: "a" }, { const: "b" }] },
                },
            },
        }, "root.json");

        assertEquals(result.properties.version, { type: "string" });
        assertEquals(result.properties.mode, { type: "string", enum: ["a", "b"] });
    });
});

Deno.test("SchemaBundler builds a compatible index signature for properties mixed with patternProperties", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "object",
                properties: { version: { const: "1.0.0" } },
                patternProperties: { "^.*$": { type: "object" } },
            },
        }, "root.json");

        assertEquals(result.patternProperties, undefined);
        assertEquals(result.additionalProperties, {
            anyOf: [{ type: "object" }, { const: "1.0.0" }, { tsType: "undefined" }],
        });
    });
});

Deno.test("SchemaBundler applies overrides and strips editor-only keywords", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "general/format_version.json": { title: "Format Version", description: "The version.", oneOf: [{ pattern: "x" }] },
            "root.json": {
                type: "object",
                examples: [{}],
                defaultSnippets: [],
                properties: {
                    format_version: { $ref: "./general/format_version.json" },
                    name: { title: "Name", type: "string", default: "x" },
                },
            },
        }, "root.json", { "general/format_version.json": "string" });

        assertEquals(result.definitions.FormatVersion, { tsType: "string", description: "The version.", title: "FormatVersion" });
        assertEquals(result.examples, undefined);
        assertEquals(result.properties.name, { type: "string" });
    });
});

Deno.test("SchemaBundler accepts JSONC sources and reports bad refs", async () => {
    await withTempCwd(() => {
        const result = bundle({ "root.json": `{ "type": "object", /* comment */ "properties": {}, }` }, "root.json");
        assertEquals(result.type, "object");

        assertThrows(() => bundle({ "bad.json": { $ref: "#/definitions/missing" } }, "bad.json"), Error, "Could not resolve");
    });
});

Deno.test("toPascalCase produces valid identifiers", () => {
    assertEquals(toPascalCase("Molang Number"), "MolangNumber");
    assertEquals(toPascalCase("minecraft:crafting_items_catalog"), "CraftingItemsCatalog");
    assertEquals(toPascalCase("1.10.0"), "_1100");
});

Deno.test("SchemaBundler types minItems: 1 lists as plain arrays but keeps longer minimums", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "object",
                properties: {
                    list: { type: "array", minItems: 1, items: { type: "string" } },
                    vector: { type: "array", minItems: 3, items: { type: "number" } },
                },
            },
        }, "root.json");

        assertEquals(result.properties.list.minItems, undefined);
        assertEquals(result.properties.vector.minItems, 3);
    });
});

Deno.test("SchemaBundler collapses a string anyOf whose branches carry editor hints such as enumSortTexts", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "string",
                anyOf: [
                    { if: { pattern: "^minecraft:" }, then: { not: {} }, else: { pattern: "^geometry\." } },
                    { enum: ["minecraft:geometry.cross"], enumSortTexts: ["\u0000"] },
                ],
            },
        }, "root.json");

        assertEquals(result.anyOf, undefined);
        assertEquals(result.type, "string");
    });
});

Deno.test("SchemaBundler drops a description-only items schema when branches type the items", async () => {
    await withTempCwd(() => {
        const result = bundle({
            "root.json": {
                type: "array",
                items: { description: "A state value." },
                oneOf: [{ items: { type: "boolean" } }, { items: { type: "string" } }],
            },
        }, "root.json");

        assertEquals(result.items, undefined);
        assertEquals(result.oneOf.length, 2);
    });
});

Deno.test("SchemaBundler deep-merges patches into source files before bundling", async () => {
    await withTempCwd(() => {
        const files = {
            "types/subject.json": { title: "Subject", type: "string", enum: ["self", "other"] },
            "events/events.json": {
                type: "object",
                properties: {
                    queue_command: { type: "object", properties: { command: { type: "string" } } },
                },
            },
        };
        const patch: SchemaPatch = {
            file: "events/events.json",
            pointer: "/properties/queue_command",
            merge: { properties: { target: { $ref: "../types/subject.json" } } },
        };

        const result = bundle(files, "events/events.json", {}, [patch]);

        assertEquals(result.properties.queue_command.properties, {
            command: { type: "string" },
            target: { $ref: "#/definitions/Subject" },
        });

        assertThrows(
            () => bundle(files, "events/events.json", {}, [{ ...patch, pointer: "/properties/missing" }]),
            Error,
            "Could not resolve",
        );
    });
});
