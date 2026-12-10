/**
 * Compile-time checks for the open material types: documented values are accepted (and therefore offered as
 * completions), undocumented ones are accepted too, and genuinely wrong types are still errors.
 * `@ts-expect-error` lines fail type-checking if the error they expect ever disappears.
 */
import { assertEquals } from "@std/assert";
import type { ClientMaterialDefine, ClientMaterialDefinition, ClientMaterials, ClientMaterialState } from "../../src/api/types/index.ts";
import { mergeMaterials } from "../../src/core/utils/composite_merge.ts";

const documented = {
    "+defines": ["ALPHA_TEST", "USE_EMISSIVE"],
    "+states": ["DisableCulling"],
    blendSrc: "SourceAlpha",
    frontFace: { stencilFunc: "Equal", stencilPassOp: "Replace" },
    samplerStates: [{ samplerIndex: 0, textureFilter: "Point" }],
} satisfies ClientMaterialDefinition;

const undocumented = {
    "+defines": ["ALPHA_TEST", "SOME_UNDOCUMENTED_DEFINE"],
    "+states": ["DisableCulling", "SomeUndocumentedState"],
    blendSrc: "SomeUndocumentedBlendMode",
    frontFace: { stencilFunc: "SomeUndocumentedFunc" },
    samplerStates: [{ samplerIndex: 1, textureFilter: "SomeUndocumentedFilter", undocumentedSamplerField: true }],
    "-samplerStates": [{ samplerIndex: 0 }],
    someUndocumentedProperty: 42,
} satisfies ClientMaterialDefinition;

const file = {
    materials: {
        version: "1.0.0",
        "my_entity:entity_alphatest": documented,
        my_other_entity: undocumented,
    },
} satisfies ClientMaterials;

const define: ClientMaterialDefine = "MY_CUSTOM_DEFINE";
const state: ClientMaterialState = "Blending";

// Known properties keep their non-string types.
// @ts-expect-error depthBias is a number
const wrongNumber: ClientMaterialDefinition = { depthBias: "high" };
// @ts-expect-error defines is a list, not a single string
const wrongShape: ClientMaterialDefinition = { "+defines": "ALPHA_TEST" };
// @ts-expect-error defines entries are strings
const wrongEntry: ClientMaterialDefinition = { "+defines": [1] };

Deno.test("open material types accept documented and undocumented values", () => {
    const merged = mergeMaterials(file, { materials: { version: "1.0.0", extra: { "+defines": [define] } } });

    assertEquals(Object.keys(merged.materials), ["version", "my_entity:entity_alphatest", "my_other_entity", "extra"]);
    assertEquals(state, "Blending");
    assertEquals([wrongNumber, wrongShape, wrongEntry].length, 3);
});
