import { assertEquals } from "@std/assert";
import * as path from "@std/path";
import { dependencyKey, localDependencies } from "../../src/core/utils/module_graph.ts";

const project = Deno.build.os === "windows" ? "C:\\Project" : "/project";
const url = (...segments: string[]) => path.toFileUrl(path.join(project, ...segments)).href;

Deno.test("localDependencies: keeps local files and drops the root and remote modules", () => {
    // The shape of `deno info --json src/entities.mod.ts`.
    const info = {
        roots: [url("src", "entities.mod.ts")],
        modules: [
            { kind: "esm", specifier: url("src", "entities.mod.ts") },
            { kind: "esm", specifier: url("src", "shared", "entity_list.ts") },
            { kind: "esm", specifier: url("src", "shared", "nested", "names.ts") },
            { kind: "esm", specifier: "https://jsr.io/@std/path/1.1.5/mod.ts" },
            { kind: "npm", specifier: "npm:/uuid@11.1.0" },
        ],
    };

    assertEquals(localDependencies(info), [
        dependencyKey(path.join(project, "src", "shared", "entity_list.ts")),
        dependencyKey(path.join(project, "src", "shared", "nested", "names.ts")),
    ]);
});

Deno.test("localDependencies: tolerates a graph with no modules", () => {
    assertEquals(localDependencies({}), []);
    assertEquals(localDependencies(undefined), []);
});

Deno.test("dependencyKey: watch event paths and deno info paths compare equal", () => {
    const fromInfo = path.fromFileUrl(url("src", "shared", "entity_list.ts"));
    const fromWatch = path.join(project, "src", "shared", "..", "shared", "entity_list.ts");
    assertEquals(dependencyKey(fromWatch), dependencyKey(fromInfo));

    if (Deno.build.os === "windows") {
        assertEquals(dependencyKey("c:\\project\\SRC\\a.ts"), dependencyKey("C:\\Project\\src\\a.ts"));
    }
});
