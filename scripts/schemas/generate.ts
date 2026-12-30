/**
 * Generates TypeScript types in `src/api/types/generated/` from the community Bedrock JSON schemas
 * (https://github.com/Blockception/Minecraft-bedrock-json-schemas, BSD-3-Clause).
 *
 * Usage:
 *   deno task schemas                 Regenerate from the commit pinned in scripts/schemas/config.json.
 *   deno task schemas --ref <sha>     Pin a different commit (use `--ref main` to take the latest), then regenerate.
 *   deno task schemas --check         Fail if the committed output differs from a fresh generation.
 */
import * as path from "@std/path";
import { parseArgs } from "@std/cli/parse-args";
import { UntarStream } from "@std/tar/untar-stream";
import { compile } from "json-schema-to-typescript";
import { SchemaBundler, type SchemaPatch } from "./bundle.ts";

interface Target {
    schema: string;
    name: string;
    out: string;
}

interface GeneratorConfig {
    repository: string;
    ref: string;
    overrides: Record<string, string>;
    /** Entries are patches; strings (`$comment`) are skipped. */
    patches?: (SchemaPatch | string)[];
    targets: Target[];
}

const scriptDir = path.dirname(path.fromFileUrl(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..", "..");
const configPath = path.join(scriptDir, "config.json");
const outDir = path.join(repoRoot, "src", "api", "types", "generated");
const cacheRoot = path.join(repoRoot, ".cache", "schemas");

const args = parseArgs(Deno.args, { string: ["ref"], boolean: ["check"] });
const configText = Deno.readTextFileSync(configPath);
const config: GeneratorConfig = JSON.parse(configText);

if (args.ref) {
    config.ref = await resolveRef(config.repository, args.ref);
    Deno.writeTextFileSync(configPath, configText.replace(/"ref": "[^"]*"/, `"ref": "${config.ref}"`));
    console.log(`Pinned ${config.repository} at ${config.ref}`);
}

const sourceRoot = await fetchSource(config.repository, config.ref);
const outputs = new Map<string, string>();

for (const target of config.targets) {
    const bundler = new SchemaBundler(sourceRoot, overridesWithoutComments(config.overrides), patchesWithoutComments(config.patches));
    const schema = bundler.bundle(target.schema, target.name);

    const ts = await compile(schema, target.name, {
        bannerComment: banner(config, target),
        additionalProperties: false,
        declareExternallyReferenced: true,
        unreachableDefinitions: false,
        strictIndexSignatures: false,
        // Don't expand minItems/maxItems into a union of every tuple length.
        maxItems: -1,
        format: true,
        style: { useTabs: true, printWidth: 140 },
        $refOptions: { resolve: { http: false, file: false } },
    });

    outputs.set(target.out, ts);
}

outputs.set("index.ts", indexFile(config));

if (args.check) {
    const stale = [...outputs].filter(([file, content]) => {
        try {
            return Deno.readTextFileSync(path.join(outDir, file)) !== content;
        } catch {
            return true;
        }
    });

    if (stale.length) {
        console.error(`Generated types are out of date: ${stale.map(([file]) => file).join(", ")}. Run \`deno task schemas\`.`);
        Deno.exit(1);
    }
    console.log("Generated types are up to date.");
} else {
    Deno.mkdirSync(outDir, { recursive: true });
    for (const existing of Deno.readDirSync(outDir)) {
        if (existing.isFile && existing.name.endsWith(".ts") && !outputs.has(existing.name)) {
            Deno.removeSync(path.join(outDir, existing.name));
        }
    }
    for (const [file, content] of outputs) {
        Deno.writeTextFileSync(path.join(outDir, file), content);
        console.log(`wrote src/api/types/generated/${file} (${content.split("\n").length} lines)`);
    }
}

function overridesWithoutComments(overrides: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(overrides).filter(([key]) => !key.startsWith("$")));
}

function patchesWithoutComments(patches: GeneratorConfig["patches"] = []): SchemaPatch[] {
    return patches.filter((patch): patch is SchemaPatch => typeof patch === "object");
}

function banner(config: GeneratorConfig, target: Target): string {
    return `/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with \`deno task schemas\`.
 *
 * Source: https://github.com/${config.repository}/blob/${config.ref}/source/${target.schema}
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file`;
}

function indexFile(config: GeneratorConfig): string {
    const lines = config.targets.map((target) => `export type * as ${target.name} from "./${target.out}";`);
    return `/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with \`deno task schemas\`.
 *
 * Types generated from https://github.com/${config.repository} at ${config.ref} (BSD-3-Clause).
 * Each schema is exported as a namespace because generated helper type names repeat across files.
 * @module
 */
${lines.join("\n")}
`;
}

async function resolveRef(repository: string, ref: string): Promise<string> {
    if (/^[0-9a-f]{40}$/.test(ref)) return ref;

    const response = await fetch(`https://api.github.com/repos/${repository}/commits/${encodeURIComponent(ref)}`, {
        headers: { Accept: "application/vnd.github.sha" },
    });
    if (!response.ok) throw new Error(`Could not resolve ${repository}@${ref}: ${response.status} ${response.statusText}`);
    return (await response.text()).trim();
}

/**
 * Downloads and extracts the repository's `source/` directory at `ref` into `.cache/schemas/<ref>/`, once.
 */
async function fetchSource(repository: string, ref: string): Promise<string> {
    const dir = path.join(cacheRoot, ref);
    const sourceDir = path.join(dir, "source");
    const marker = path.join(dir, ".complete");

    try {
        Deno.statSync(marker);
        return sourceDir;
    } catch {
        // Not cached yet.
    }

    console.log(`Downloading ${repository}@${ref}...`);
    const response = await fetch(`https://codeload.github.com/${repository}/tar.gz/${ref}`);
    if (!response.ok || !response.body) throw new Error(`Download failed: ${response.status} ${response.statusText}`);

    try {
        Deno.removeSync(dir, { recursive: true });
    } catch {
        // Nothing partial to clean up.
    }
    Deno.mkdirSync(dir, { recursive: true });

    const entries = response.body.pipeThrough(new DecompressionStream("gzip")).pipeThrough(new UntarStream());

    for await (const entry of entries) {
        // Archive paths are "<repo>-<sha>/source/...": keep only source/, and never write outside the cache.
        const relative = entry.path.split("/").slice(1).join("/");
        const inSource = relative.startsWith("source/") && relative.endsWith(".json");
        const target = path.resolve(dir, relative);

        if (!inSource || !target.startsWith(path.resolve(dir) + path.SEPARATOR) || !entry.readable) {
            await entry.readable?.cancel();
            continue;
        }

        Deno.mkdirSync(path.dirname(target), { recursive: true });
        await entry.readable.pipeTo((await Deno.create(target)).writable);
    }

    Deno.writeTextFileSync(marker, ref);
    return sourceDir;
}
