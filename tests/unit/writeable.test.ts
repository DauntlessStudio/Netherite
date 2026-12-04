import { assertEquals } from "@std/assert";
import { MinecraftWriteable } from "../../src/api/classes/minecraft_writeable.ts";
import type { ModuleResponse, WriteableResponse } from "../../src/core/core.ts";

type TestObj = { identifier?: string; [key: string]: unknown };

/** Minimal concrete writeable exposing the protected `encode`. */
class TestWriteable extends MinecraftWriteable<TestObj, TestObj> {
    public get Identifier(): string {
        return this.minecraftObj.identifier ?? "";
    }

    public get Object(): TestObj {
        return this.minecraftObj;
    }

    protected validate(): TestObj {
        return this.minecraftObj;
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return { endpoint: "BP/test.json", response: { name: this.Shortname, data: this.encode() } };
    }

    public encodeToString(): string {
        return new TextDecoder().decode(new Uint8Array(this.encode()));
    }
}

Deno.test("Shortname strips the namespace", () => {
    assertEquals(new TestWriteable({ identifier: "ns:thing" }).Shortname, "thing");
    assertEquals(new TestWriteable({ identifier: "thing" }).Shortname, "thing");
});

Deno.test("encode replaces IDENTIFIER and SHORTNAME", () => {
    const writeable = new TestWriteable({ identifier: "ns:thing", texture: "textures/SHORTNAME", ref: "IDENTIFIER" });
    const parsed = JSON.parse(writeable.encodeToString());

    assertEquals(parsed.texture, "textures/thing");
    assertEquals(parsed.ref, "ns:thing");
});

Deno.test("encode unwraps __FLOAT__ strings into float literals", () => {
    const writeable = new TestWriteable({ identifier: "ns:thing", a: "__FLOAT__1.0", b: "__FLOAT__-2.0" });
    const text = writeable.encodeToString();

    assertEquals(text.includes(`"a": 1.0`), true);
    assertEquals(text.includes(`"b": -2.0`), true);
    assertEquals(text.includes("__FLOAT__"), false);
});

Deno.test("modify deep-merges into the existing object", () => {
    const writeable = new TestWriteable({ identifier: "ns:thing", nested: { a: 1 } });
    writeable.modify({ nested: { b: 2 } });

    assertEquals(writeable.Object.nested, { a: 1, b: 2 });
});
