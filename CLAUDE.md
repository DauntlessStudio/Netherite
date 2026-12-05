# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Netherite (`@coldiron/netherite` on JSR) is a Deno/TypeScript CLI and API for building Minecraft Bedrock projects (worlds, add-ons, skin packs). Users run `netherite init/build/export/...` inside a generated project whose sources live in `src/` and whose output goes to `dist/` (and, via junctions, into Minecraft's `development_behavior_packs` / `development_resource_packs`). The README is the user-facing guide to project layout, `$KEYWORD` replacement, modules, and `*.mod.ts` files.

## Commands

There is no lint task. `deno task check` plus `deno task test` are the correctness gates, and CI (`.github/workflows/test.yml`) runs both plus the integration tests.

- `deno task check` — type-check all four entry points (`core`, `cli`, `api`, `cli/install`). Run this after any change.
- `deno task test` — unit tests in `tests/unit/` (`Deno.test` + `@std/assert`). Run a single file with `deno test -A tests/unit/text.test.ts`.
- `deno task test:integration` — builds fixture projects from `tests/fixtures/` in a temp dir and asserts on `dist`. `tests/helpers/build_runner.ts` is spawned with the temp dir as cwd (several build classes capture `Deno.cwd()` at import time) and passes `ignoreSymlinks` so nothing is written to the Minecraft directory. The temp project's `deno.json` maps `@coldiron/netherite/api` to this repo. `deno task test:all` runs both. `tests/integration/watch.test.ts` runs `tests/helpers/watch_runner.ts` (a `--watch` build that shuts down the module daemon when stdin closes) and edits files under it; each mod file edit adds a unique `item_texture` key, and the test waits for that key in `dist` instead of sleeping. Shared fixture setup is in `tests/helpers/fixture.ts`.
- `deno task dev <command> [args]` — run the CLI from source (note: `deno task` runs with cwd = this repo).
- `deno task install` — install the working tree globally as the `netherite` binary.
- `deno task smoke` — `install` and then `init`, which deletes and recreates `../Test` as a sample world project.

Testing notes: tests that touch `Config` must call `useTestOptions()` (`tests/helpers/options.ts`) first, because `Config.Options` exits the process when unset. Use `withTempCwd()` for anything that writes to `dist`. Import core classes through `src/core/classes/index.ts`; importing `build/composite.ts` directly first hits a circular-import initialization error. `tests/` is excluded from `deno publish`.
- `deno task schemas` — regenerate `src/api/types/generated/` from the Blockception community schemas at the commit pinned in `scripts/schemas/config.json`. `--ref <sha|main>` re-pins first; `--check` fails if the committed output is stale (CI runs this). Downloads are cached in `.cache/schemas/<sha>/` (gitignored). Never hand-edit generated files: fix the input in `config.json` (`targets`, `overrides`) or the transforms in `scripts/schemas/bundle.ts`.
- `deno task encode` — regenerate `src/templates/encoded.ts` from the binary/non-`.ts` files under `src/templates/`. Run it after adding or changing any template image or `level.dat`.
- Release: version is in `deno.json` (`version`); `changelog.md` lists user-visible changes per version. Pushing to `main` publishes to JSR via `.github/workflows/publish.yml`. Work happens on `develop`.

### Testing local changes to `build` / `export`

`netherite build` (and export) does **not** run the global install's code directly. Unless the hidden `--local` flag is passed, it re-invokes `jsr:@coldiron/netherite@<version>/cli` using the version pinned in the *project's* `deno.json` (`src/cli/utils/jsr.ts`, `Config.LocalNetheriteVersion`). To exercise source changes against a project, run from that project's directory with `--local`, e.g. `deno run -A <repo>/src/cli/cli.ts build --local`, or point the project's `@coldiron/netherite` import at the local repo.

## Architecture

Three exported surfaces (see `exports` in `deno.json`):

- **`src/cli/`** — `cli.ts` imports `commands/index.ts`, whose side-effect imports each construct a `Command` and `.register()` it. `command.ts` is a small custom parser on top of `@std/cli/parse-args`; nested commands (`new`, `package`) use `addSubCommand`. Each command defines `validateArgs` and `action`.
- **`src/core/`** — build engine, shared by the CLI. `classes/project.ts` (`Project.build`) is the pipeline: ingest config → clear `dist` → create junctions → `Module.build` → `Static.build` → `Script.build` (esbuild, `main.ts` entry, optional minify/obfuscate) → `Language.build` → `CompositeJSON.build` → `Manifest.build`. Each stage in `classes/build/` also supports `--watch` and has an `endWatch` used by `Project.rebuild`. `Config` (`classes/config.ts`) is a static singleton holding project options and resolved paths (`Config.Paths.bp/rp`, `MojangDirectory`, etc.).
- **`src/api/`** — what users import in `netherite.config.ts` and `*.mod.ts` files. `types/` are Bedrock JSON schemas as TS types; `classes/` are `MinecraftWriteable` subclasses (`MinecraftServerEntity`, `MinecraftClientLanguage`, …).

### Generated types

`src/api/types/generated/` is produced by `deno task schemas` and exported as namespaces from `generated/index.ts` (`Generated.Particle.Particle`), because helper type names repeat between files. The hand-written files in `src/api/types/` are being migrated to thin aliases over the generated types one file at a time (`manifest.ts` is done); keep their exported names stable so API classes and users don't break, and put Netherite-specific widening (`$NAMESPACE` identifiers, `"__FLOAT__"` values) in the alias layer, never in generated files. For poorly documented formats use `Open<T>` / `OpenString<T>` (`types/open.ts`), which keep known values as completions but accept any string and extra properties (see `client_material.ts`). Don't wrap an `Open` type in `NonNullable`: `T & {}` folds the literals into `string & {}` and completions are lost. `scripts/schemas/bundle.ts` merges the multi-file source schemas into one schema per target before `json-schema-to-typescript` runs: each referenced file becomes one definition, `if`/`then` becomes `anyOf`, validation-only `oneOf`s on primitives collapse, and properties mixed with `patternProperties` get a union index signature (avoids TS2411).

### Module daemon (`*.mod.ts` and `netherite.config.ts` execution)

Both the project config and every `*.mod.ts` file are executed in a separate long-lived Deno process, not imported by the CLI. `ModuleManager` (`core/classes/build/worker.ts`) picks a free localhost port, spawns `deno run` with the *project's* `deno.json` and a base64 data-URL script built from `ModuleWriter.toString()`, then POSTs `{script, options}` to it (with retries while it starts listening). The daemon runs each request in a new Web Worker (`ModuleWriter.workerMain`), which has its own module map, so the script *and everything it imports* are loaded fresh, and runs share no state. Inside the Worker, constructing any `MinecraftWriteable` calls `ModuleWriter.register`; after the script is imported, each writeable's `generate()` returns `{endpoint, response}` with the file bytes as a `number[]`.

Consequences:
- `ModuleWriter` is stringified, and `workerMain` is stringified again into the Worker, so both must be self-contained: no references to imports or other module-scope symbols.
- Every Worker re-evaluates `@coldiron/netherite/api`, so the API must not import runtime values from `core/core.ts` or `core/classes/index.ts`, which pull in the whole build engine (esbuild and other npm packages, about 300ms per run). Import types from there, and values such as `ModuleWriter` and `deepMerge` from their own files.
- `Module.build` runs mod files concurrently (one Worker each) and applies their output in file order. In watch mode it also records each mod file's local imports with `deno info --json` (`core/utils/module_graph.ts`); `Static.syncPath` calls `Module.dependencyChanged` for every changed file that is not a `*.mod.ts`, and the mod files importing it are queued and run again. Only `src/` is watched, so a dependency outside it is picked up on the next save of the mod file.
- Always call `ModuleManager.shutdown()` when done (the CLI does it in `finally`), or the process hangs.
- `Module.apply` maps endpoints: endpoints that match a key in `composites` are merged into composite JSON; the endpoint `"language"` feeds `Language`; everything else must start with `BP/`/`RP/` and is resolved to a pack root (`$PATH` → `<studio>/<pack>`) by `resolveModuleOutput` (`core/utils/output_path.ts`). Mod output is untrusted: the daemon can't write, but the CLI writes *and later deletes* the paths it returns. So every output is checked before anything is written (it must stay inside its pack and `dist`, and language lists must be in `LANG_TYPES`), and one bad entry rejects the whole mod file's result. Don't add a write path for mod output that skips this check; validation in the API classes doesn't count, because user code can bypass it.
- `Module.filemap` records only the output *keys* of each mod file's last run (dist paths, composite keys, `"language"`), not contents. In watch mode, static sources win over mod output as they do in a full build: `Static.build` records each copied file in `DistOwners` (`core/utils/dist_owners.ts`), and `Module.apply` skips writing, and never deletes, a path a static source owns. When a static source is deleted, `Static.restore` copies the next static source, or reruns the mod files that claim the path (`Module.claimants`). A dropped mod output that another mod file still claims makes that mod file rerun instead of being deleted. Removals use `removeIfExists`, so an output that is already gone is not an error.

### Merging and keywords

- `CompositeJSON` (`build/composite.ts`) merges `terrain_texture`, `item_texture`, `sounds`, `sound_definitions`, `blocks`, `skins`, `entity_material` (`materials/entity.material`) and `crafting_item_catalog` JSON from the main project, modules, and mod output. The main project's entries win over modules'. The default merge is `deepMerge`, which concatenates arrays; pass a `CompositeMerge` as the third constructor argument when that is wrong (`core/utils/composite_merge.ts` has the catalog merge, keyed by category and group name, and the material merge, which replaces whole definitions). Each mod file's contributions are kept under its own `virtual:<file>` entry and replaced on every run (`replaceData`), so dropped entries leave the output. `build()` merges `virtual*` entries before files, whatever order they were added in, and deletes the output when nothing contributes. A new composite also needs an `ingestDir` call in `Static.processBehaviorPath`/`processResourcePath` and, for mod output, an API writeable whose endpoint is the composite's key. `Language` does the same for `.lang` files and generates `languages.json`.
- `$FORMATVERSION`, `$NAMESPACE`, `$PATH`, etc. are replaced by `keywordReplacer` (`core/utils/text.ts`), which `core/utils/fileIO.ts` applies to file contents and paths as files are written to `dist`. `MinecraftWriteable.encode` additionally replaces `IDENTIFIER`/`SHORTNAME` and unwraps `"__FLOAT__1.0"` strings into numeric literals, which lets floats like `1.0` keep their decimal point in output JSON.
- `manifest.json` files are always generated (`build/manifest.ts`). Script module versions come from the project's `deno.json`.

### Templates

`src/templates/` contains what `netherite init` writes. Each file builds a `TemplateFile` (`template.ts`) with optional `conditions`, and `TemplateFile.write()` writes them all. Text templates are `.ts` modules. Binary assets are read from `encoded.ts`, so the raw files only matter as inputs to `deno task encode`.
