import { assertThrows } from "@std/assert";
import { MinecraftServerSpawnRules } from "../../src/api/classes/server_spawn_rules.ts";
import type { ServerSpawnRulesLoose } from "../../src/api/types/index.ts";

/** Exposes the protected `validate`. */
class TestSpawnRules extends MinecraftServerSpawnRules {
    public runValidate() {
        return this.validate();
    }
}

Deno.test("spawn rules require an identifier", () => {
    const rules = new TestSpawnRules({ "minecraft:spawn_rules": { conditions: [] } });
    assertThrows(() => rules.runValidate(), Error, "identifier is required");
});

Deno.test("spawn rules require population_control", () => {
    // The types already reject this; the check is for untyped input.
    const obj = { "minecraft:spawn_rules": { description: { identifier: "ns:thing" } } } as unknown as ServerSpawnRulesLoose;
    assertThrows(() => new TestSpawnRules(obj).runValidate(), Error, "ns:thing require minecraft:spawn_rules.description.population_control");
});
