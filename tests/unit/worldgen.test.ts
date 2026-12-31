import { assertEquals, assertThrows } from "@std/assert";
import { MinecraftClientTextureSet } from "../../src/api/classes/client_texture_set.ts";
import { MinecraftServerFeature } from "../../src/api/classes/server_feature.ts";

/** Exposes the protected `validate` and warnings. */
class TestFeature extends MinecraftServerFeature {
    public runValidate() {
        this.validate();
        return this.warnings;
    }
}

class TestTextureSet extends MinecraftClientTextureSet {
    public runValidate() {
        return this.validate();
    }
}

const scatter = { description: { identifier: "scatter" }, places_feature: "ns:thing" };

Deno.test("a feature file has exactly one feature type", () => {
    assertThrows(() => new TestFeature({}).runValidate(), Error, "exactly one feature type");
    assertThrows(
        () => new TestFeature({ "minecraft:scatter_feature": scatter, "minecraft:sequence_feature": { description: scatter.description, features: [] } }).runValidate(),
        Error,
        "minecraft:scatter_feature, minecraft:sequence_feature",
    );
});

Deno.test("old scatter settings warn only when the format version is not set", () => {
    assertEquals(new TestFeature({ "minecraft:scatter_feature": { ...scatter, iterations: 1 } }).runValidate()?.length, 1);
    assertEquals(new TestFeature({ format_version: "1.13.0", "minecraft:scatter_feature": { ...scatter, iterations: 1 } }).runValidate(), undefined);
    assertEquals(new TestFeature({ "minecraft:scatter_feature": { ...scatter, distribution: { iterations: 1 } } }).runValidate(), undefined);
});

Deno.test("texture sets reject layers that can't be combined", () => {
    assertThrows(() => new TestTextureSet({ "minecraft:texture_set": { color: "a", normal: "n", heightmap: "h" } }, "a").runValidate(), Error, "both normal and heightmap");
    assertThrows(() => new TestTextureSet({ "minecraft:texture_set": {} }, "a").runValidate(), Error, "color");
});
