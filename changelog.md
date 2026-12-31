# Changelog
## [1.4.0]
- Fixed side effect in `MinecraftClientEntity` validation that could add empty objects.
- Added the `$DEVELOPMENT` keyword, `true` in development builds (`netherite build`, `netherite test`) and `false` in production builds (`netherite export`, `netherite validate`). In scripts it is resolved while bundling, so production builds leave out code inside `if ($DEVELOPMENT)`. For development-only content, check `Context.options.environment` in a `*.mod.ts` file.
- Production builds now always remove code behind a false `$BETA` or `$DEVELOPMENT`, including `netherite export --no-obfuscate`, which previously kept it in `main.js` as dead code.
- Added the `uuids` option to `netherite.config.ts`, which sets fixed manifest UUIDs per category (such as `behavior` and `resource`), so a project converted to Netherite keeps the UUIDs it was released with. Categories left out are still derived from `uuid`. An unknown category or an invalid UUID fails the build with an error.
- `netherite export` (and `netherite validate`) no longer includes the inline source map in `main.js`, which carried the project's TypeScript sources. `netherite build` keeps it for debugging.
- Added `target` to the `queue_command` entity event response, which picks the entity in the event's context that runs the command (such as `other`).
- `MinecraftServerRecipe` now writes smithing table recipes (`minecraft:recipe_smithing_transform` and `minecraft:recipe_smithing_trim`) and brewing container recipes (`minecraft:recipe_brewing_container`), named after their identifier like the other recipes. Added the `ServerRecipeSmithingTrim` and `ServerRecipeSmithingTrimData` types, and `ServerRecipe` now includes the smithing and brewing container recipe types.
- Fixed a module's files overriding the project's `*.mod.ts` output in `.lang` files and merged files (such as `sounds.json`, `blocks.json`, the texture lists and `entity.material`), a regression in 1.3.2. Anything in the project now overrides a module. From lowest to highest priority: module `*.mod.ts` files, module files, project `*.mod.ts` files, project files.
- Added `MinecraftServerSpawnRules` for writing entity spawn rules (`spawn_rules/*.json`) from `*.mod.ts` files, with the `ServerSpawnRules*` types.
- Added `*.mod.ts` classes for more file types, each with matching types:
  - Behavior pack: `MinecraftServerAnimation`, `MinecraftServerAnimationController`, `MinecraftServerBiome`, `MinecraftServerFeature`, `MinecraftServerFeatureRule` and `MinecraftServerDialogue`.
  - Resource pack: `MinecraftClientBiome`, `MinecraftClientFog`, `MinecraftClientTextureSet` and `MinecraftClientFlipbookTextures`.
- Added `MinecraftGenericJSON` and `MinecraftGenericText`, which write any other JSON or text file to a path starting with `BP/` or `RP/`. Paths outside the two packs are rejected, and so are files Netherite merges or generates, such as `RP/sounds.json`.
- `flipbook_textures.json` is now merged from modules, `*.mod.ts` files and the project. Previously the project's file replaced a module's. An entry for the same `atlas_tile`, `atlas_index` and `atlas_tile_variant` is replaced by the source with priority.
- `$NAMESPACE` is now replaced in the output paths of `*.mod.ts` files, such as in a `subpath`.
- Output paths from `*.mod.ts` files can no longer contain Windows device names (such as `NUL` or `COM1.json`) or names ending in a dot or space, which could write to something other than the named file.
## [1.3.2]
- Fixed lang entries from `*.mod.ts` files overriding the same entries in the project's `.lang` files. Entries in `.lang` files now always win.
- Fixed `.lang` output containing the same key twice when one source used a keyword (`item.$NAMESPACE:sword`) and another the resolved value (`item.my_ns:sword`).
- Fixed `.lang` values being cut off at a second `=`, such as in a URL.
- Lists in merged files (`sounds.json`, `sound_definitions.json`, `blocks.json`, `terrain_texture.json` and `item_texture.json`) are now replaced by the source with priority instead of joined. Joining produced invalid values, such as a `pitch` range with four numbers. This also applies to the `sounds` of a sound definition: to add variations to a module's sound, list all of them in the project's definition.
- A skin in `skins.json` with the same `localization_name` as a module's skin now replaces it instead of being listed twice.
- The project's `*.mod.ts` files now always win over a module's `*.mod.ts` files in merged files. Previously it depended on the order the directories were read in.
- In `netherite build --watch`, a module file created after the build started no longer overrides the project's entries in merged files, and lines removed from a `.lang` file are now removed from the output.
## [1.3.1]
- `@minecraft/math`, `@minecraft/vanilla-data` and `@minecraft/gameplay-utilities` are bundled into `main.js` again. 1.3.0 left them as imports that the game can't resolve. Only native script modules such as `@minecraft/server` stay as imports.
- `@minecraft/gameplay-utilities` in `deno.json` is no longer added to the behavior pack manifest as a dependency.
## [1.3.0]
- `netherite init` no longer prompts when `--name`, `--author` and `--namespace` are given, so agents and scripts can run it. Other options use defaults when left out: the latest `format_version`, an `add-on` with Vibrant Visuals and, for worlds, no skin pack. Such a run publishes to GitHub only with `--publish`, to your own account with the project name as the repo name. When any of the three is missing, init prompts for every option not given, as before. Without a terminal it then exits with an error naming the three flags, instead of exiting silently.
- `netherite init` checks for a newer Netherite only when it prompts, and never offers an update when a beta is installed.
- New projects depend on the Netherite version that ran `netherite init` instead of the latest release, and its CLI is cached in `deno.lock`.
- The Netherite installer (`deno run -A jsr:@coldiron/netherite/install`, `netherite update` and the `install` task) now grants network access to `registry.npmjs.org`, `net-secondary.web.minecraft-services.net` and `www.minecraft.net`, which `setup-tests`, `validate` and `test` need to look up `@minecraft/*` versions and download Bedrock Dedicated Server. Reinstall Netherite to pick up the new permissions.
- Added `netherite ci`, which adds GitHub Actions workflows to a project: script checks, Creator Tools validation and GameTests, on pull requests and on pushes to `main`. Each check is a reusable workflow that can also run on its own. `netherite init --ci` adds them to a new project. Adding the GameTest workflow also sets up the test suite, as `netherite setup-tests` does. The workflows still resolve a Netherite release in its first 24 hours, when Deno's minimum dependency age would otherwise refuse it, by allowing only dependencies published up to that release.
- Added `netherite check`, which runs `deno check` on `src/behavior_pack/scripts/main.ts` and `deno lint` on the scripts and tests of the project and its modules.
- `netherite validate` now parses the Creator Tools report and can ignore results with the new `validate` option in `netherite.config.ts` (by generator, check number and path glob, with named `profiles` chosen with `--profile`). It runs a pinned Creator Tools version through `npx` instead of installing the latest one globally, validates a production build without creating junctions, runs the Netherite version in the project's `deno.json`, and fails with exit code `2` when Node.js is missing instead of passing. It no longer runs `deno check`; use `netherite check`.
- Added `netherite setup-tests`, which adds a GameTest suite in `src/behavior_pack/scripts/tests`, the `@minecraft/server-gametest` dependency for the project's `format_version`, and an import in `main.ts` that loads the suite only in beta builds. It skips `@minecraft/server-gametest` versions that are too new for Deno's minimum dependency age.
- Added `netherite test`, which runs the project's GameTests on Bedrock Dedicated Server and writes JUnit results. Options are under `tests` in `netherite.config.ts`. Running the server needs agreement to the Minecraft EULA: `setup-tests`, `ci` and `init --ci` ask once and save it as `tests.accept_eula`, or pass `--accept-eula`, or set `MINECRAFT_EULA_ACCEPTED=true`.
- Added the `$BETA` keyword, `true` in beta builds and `false` otherwise. In scripts it is resolved while bundling, so code behind `if ($BETA)` is removed from other builds.
- `netherite build` and `netherite export` now exit with the error code of the Netherite version they run, so a failed build fails CI.
- Added `--beta` flag to `netherite build` and `netherite export`. `@minecraft/*` script modules with a `-beta` version in `deno.json` are only added to the manifest when it is passed; otherwise they are skipped with a warning.
- The behavior pack manifest now includes every native `@minecraft/*` script module in `deno.json` (such as `@minecraft/server-gametest` and `@minecraft/debug-utilities`), not only `@minecraft/server` and `@minecraft/server-ui`. A missing `@minecraft/server` import no longer fails the build.
- Added `MinecraftServerManifest` and `MinecraftClientManifest` classes for writing manifests from `*.mod.ts` files, with `fromDefault()` to start from the generated manifest.
- Added the read-only `Context` API for `*.mod.ts` files, exposing project options, the `--beta` state, manifest UUIDs, script dependencies and the default manifests.
- `Manifest` is now generated from the community schema and covers manifest format versions 1, 2 and 3 (`ManifestV1`, `ManifestV2`, `ManifestV3`). Manifest versions are typed as `[major, minor, patch]` tuples, and an invalid `format_version` in `netherite.config.ts` now fails the build with a clear error.
- Added `MinecraftClientParticle` for writing particle effects from `*.mod.ts` files.
- Added `materials/entity.material` as a merged file, with `MinecraftClientMaterial` for adding materials from `*.mod.ts` files. A material defined by both a module and the project uses the project's definition. Material types are open: documented defines, states and settings autocomplete, but undocumented values and properties are accepted.
- Added `MinecraftClientSounds` and `MinecraftClientSoundDefinitions` for adding entries to `sounds.json` and `sounds/sound_definitions.json` from `*.mod.ts` files. The project's own files win on conflicts.
- Added `item_catalog/crafting_item_catalog.json` as a merged file, with `MinecraftServerCraftingItemCatalog` for adding items from `*.mod.ts` files. Categories and groups with the same name are combined and duplicate items are dropped.
- `format_version` in `netherite.config.ts` must be `<major>.<minor>.<patch>` (for example `1.21.90`). Any other value fails the build with an error, and a four-part version such as `1.26.60.5` gets a suggested fix. `netherite init` now drops the fourth part of Mojang's latest version (writing `1.26.60` for `1.26.60.5`), and it rejects an invalid `--format_version` or prompt answer.
- In `netherite build --watch`, editing a file imported by a `*.mod.ts` file (such as `src/shared/entity_list.ts`) now runs that mod file again. Previously the change was not detected, and the old version of the file kept being used until the build was restarted, even after saving the mod file.
- Fixed writeables created at the top level of a file shared by several `*.mod.ts` files being written only for the first mod file that imported it.
- `.ts` files in the resource pack are no longer copied to `dist`, matching the behavior pack.
- Fixed merged files (such as `item_texture.json`, `terrain_texture.json` and `entity.material`) writing the same key twice when one source used a keyword (`$NAMESPACE_glow`) and another the resolved value (`my_ns_glow`). Keywords are now replaced before merging.
- Security: output from `*.mod.ts` files can no longer be written to, or deleted from, anywhere outside its pack in `dist`. An endpoint must start with `BP/` or `RP/` and stay inside that pack, so `../` in an identifier or a custom endpoint is rejected. Language names must be known languages, such as `en_US`. When a mod file returns an invalid output, its whole output is rejected with an error and nothing from it is written.
- `namespace` in `netherite.config.ts` may only contain letters, numbers, `_`, `.` and `-`, and neither part of it can be `.` or `..`. Any other value fails the build with an error.
- In `netherite build --watch`, a `*.mod.ts` file that stops producing a file no longer logs an error if that file was already deleted from `dist`.
- In `netherite build --watch`, entries a `*.mod.ts` file stops adding to a merged file (such as `item_texture.json`, `blocks.json` or `sound_definitions.json`) are now removed, including when the mod file is deleted. Previously they stayed until the build was restarted, and running a mod file again could add its entries twice.
- In `netherite build --watch`, files in `src/` now keep priority over `*.mod.ts` output for the same path, as in a full build. A mod file no longer overwrites them, and no longer deletes them when it stops producing that path. Deleting the file from `src/` writes the mod file's output in its place.
- The API types used by the `Minecraft*` classes are now generated from the community schemas at https://github.com/Blockception/Minecraft-bedrock-json-schemas instead of written by hand, so they cover current properties and carry their documentation. Existing type names still work, and each part of a file format now has its own exported type (such as `ClientEntityDescription`, `ServerItemDescription`, `ServerLootTablePool`, `ServerTradeTableGroup`, `ClientAnimationControllerState`, `ClientRenderControllerColor` and every entity, item and block component). The full generated types are also exported as `netherite.Generated` (for example `netherite.Generated.ServerEntity.EventBase`).
- Components and other objects in the API types no longer accept properties that aren't part of the format. Code that set one of these now gets a type error:
    - Entity component properties that don't exist on that component, such as `cooldown_time` on `minecraft:behavior.random_stroll`, and the components `minecraft:dash` (use `minecraft:dash_action`), `minecraft:behavior.enderman_leave_block` and `minecraft:behavior.enderman_take_block`, whose type names are kept but marked deprecated. `minecraft:entity_armor_equipment_slot_mapping` and its `EntityArmorEquipmentSlotMapping` type are removed, because no such component exists.
    - Loot tables: `bonus_chance` on a pool (it belongs in `tiers`).
    - Recipes: `group` on furnace and brewing recipes, a furnace `output` object (it is an item identifier string), and `{ context }` inside an `unlock` list (it is a single object, `unlock: { context: "PlayerInWater" }`).
    - Items: `minecraft:icon` with `default` directly inside it (use `{ textures: { default } }`), and `max_weight_limit` in `minecraft:storage_item` (use `minecraft:storage_weight_limit`).
    - Sound definitions: `load_on_low_memory`, and a boolean `__use_legacy_max_distance` (use `"true"` or `"false"`). In `sounds.json`, `individual_event_sounds` holds an `events` map.
    - Animations: a single value for a bone's `rotation` or `position` (use `[x, y, z]` or keyframes).
- Fixed API types that rejected valid files: loot pool `conditions` (no condition was accepted before), `conditions` on `furnace_smelt`, `weight` in an entity event's `randomize` list, string furnace recipe outputs, a list as `minecraft:placement_filter`'s `block_filter`, color tint methods such as `grass` in block `material_instances`, a hex color for `minecraft:dyeable`, and a list of commands in an animation `timeline`. `ServerLootItemFunction` is now exported.
- In `netherite build --watch`, files inside a folder created or moved into `src/` (such as a pasted folder) are now copied to `dist`. On Linux, files written into a new folder right after it was created were missed.
## [1.2.1] - 09/9/2026
- Fixed issue where the `netherite build --obfuscated` flag wasn't processed.
- Fixed issue where `netherite package update` did not properfly fetch the package state making it difficult to install the latest package correctly.
- Fixed issues related to the `netherite update` command.
## [1.2.0] - 08/13/2026
- Added `--obfuscate` flag to `netherite build` which obfuscates the compile JavaScript.
- Added `--no-obfuscate` flag to `netherite export` which prevents the default obfuscatation of the compiled JavaScript.
## [1.1.0] - 07/14/2026
- Added `netherite update` command which can be used to install a global version of Netherite.
- Added a version check step to `netherite init` which will prompt the user to update if they are not on the latest version.
- Added `--type addon` option to `netherite export` which exports the packs into an `.mcaddon` file.
- Fixed issue where `MinecraftServerEntity` expected a string for event triggers rather than an event trigger object.
- Fixed issue where `netherite new ...` commands could fail depending on how the lang file was configured.
- Fixed issue where the pack names when using `netherite export --type publish` were not clamped to 10 characters as Auger requires.
- Improvements to `netherite build` and `netherite export` which now utilize Deno's caching process. This prevents issues related to build failing when offline, and hotfixes failing because the JSR remote locks updates for 24 hours to prevent supply-chain attacks.
## [1.0.1] - 07/13/2026
- Fixed issue where the validator for Server and Client entities was overly opinionated.
## [1.0.0] - 06/10/2026
- Updated `package create` and `package publish` to work around git tags instead of versioned folders.
- Added `package update` command
- Updated Install Requirements
## [0.10.0] - 04/08/2026
- Changed all reserved keywords to use a `$` prefix. The keyword list is: `$FORMATVERSION, $ENVIRONMENT, $NAMESPACE, $VERSION, $AUTHOR, $NAME, $PATH`.
- Fixed some type issues with `ServerEntityComponents`.
- Added `$NAMESPACE` support to file paths. The filepath `structures/$NAMESPACE/example.mcfunction` will now export to `structures/my_project/example.mcfunction` for example.
---
## [0.9.0] - 03/31/2026
- Added `MinecraftClientLanguage` class, allowing for the programmatic addition of lang entries in mod files.
- Deprecated `MinecraftPushable` type. `MinecraftServerEntity` instances using `minecraft:pushable` will automatically convert to using `minecraft:pushable_by_block` and `minecraft:pushable_by_entity`.
-  Added `MinecraftClientTexture` class, allowing for the programmatic addition and manipulation of textures in mod files.
- Fixes and improvements to Recipe related types.
- Fixed issue where composite file types (item_texture, terrain_texture, etc.) were being written to the project root in addition to their normal output location.
---
## [0.8.1] - 03/25/2026
- Fixed issue where `MinecraftServerRecipe` didn't support `minecraft:recipe_furnace` or `minecraft:recipe_brewing_mix`.
---
## [0.8.0] - 03/9/2026
- Added `MinecraftServerBlock.createItem` which would modify the block and add a `MinecraftServerItem` block placer.
- Added `ServerTradeTable` to API.
- Added `ServerLootTable` to API.
- Improved `MinecraftWriteable` performance and stability.
- Improved error feedback.
- Changed Mod files (`*.mod.ts`) to now work anywhere, not just in `modules/` directories.
- Changed build time message to seconds instead of milliseconds.
- Changed default init option to add-on.
- Removed fatal error that occured when using a namespace that didnt' follow the `<author>_<pack>` convention. It now gives a best practice warning but builds anyway.
- Removed `MinecraftWriteable`'s `encode` and `generate` methods which should only be called internally by the framework, from the API.
- Removed skin pack prompt when initializing add-on.
- Fixed issue where entity float properties deserialized as whole numbers, causing an error in Minecraft.
- Fixed issue where text processing wasn't applied to `*.material` files, preventing the NAMESPACE keyword from working in materials.
- Fixed some `MinecraftClientEntity` properties not accepting all valid value types.
---
## [0.7.0] - 02/23/2026
- Added `MinecraftServerBlock` to API.
- Added `MinecraftServerRecipe` to API.
- Added `MinecraftClientTerrainTexture` to API.
---
## [0.6.0] - 01/28/2026
### Changes
- Fixed issue where lang entries could duplicate across multiple categories.
- Fixed issue where modules were ingested after project files, preventing project specific overrides.
- Fixed issue where changing git branches could corrupt the build process resulting in missing files in the dist.
- Fixed issue where the `animate` field for `MinecraftClientAttachable` didn't accept key value pairs.
---
## [0.5.1] - 01/12/2026
### Changes
- Fixed issue where `netherite build --watch` was terminating after a successful build rather that awaiting file changes. Now `build --watch` will prompt the user "Press any key to exit..." for the signal to terminate the program.
---
## [0.5.0] - 01/12/2026
### Changes
- Added `ENVIRONMENT` keyword that resolves to `development` or `production` depending on whether you ran `netherite build` or `netherite export`.
- Added `vibrant_visuals` option to `netherite.config.ts` which adds the `pbr` cabability when generating RP `manifest.json` files.
---
## [0.4.0] - 10/29/2025
### Changes
- Changed dev pack install location from from the Universal Windows Platform (UWP) over to the Game Development Kit (GDK) platform.
- Changed behavior pack output from `<studio_name>_<pack_id>_<rp|bp>` to `<pack_id>_<rp|bp>`.
---
## [0.3.4] - 10/2/2025
### Changes
- Fixed issue where temporary files created by external programs (like image editors) could crash the build watch process.
- Fixed issue where the `animate` property in `MinecraftClientEntity` only accepted strings instead of allowing for key value pairs.
- Fixed issue where the auto-generated manifest's dependency section could fail to properly parse the installed dependency's version. Also added support for detecting the `-beta` flag.
---
## [0.3.3] - 9/25/2025
### Changes
- Fixed issue where `.mcfunction` files did not perform text replacement for keywords like `NAMESPACE`.
---
## [0.3.2] - 9/11/2025
### Changes
- Fixed issue where `new attachable` command improperly handled the `--stack` argument, causing it to default to 64 and incorrectly be written as a string if provided.
- Fixed issue where composite files (files who's ouput is combined from the base project and modules, such as sounds.json or en_US.lang) would print unhelpful error messages when unable to parse, and did not log successful file writes.
- Fixed issue where `blocks.json` would generate in the dist as an empty JSON object if no source files existed.
- Fixed issue where deleting entries in composite files, or deleting the file entirely, would not remove the entries from the dist while using `build --watch` requiring a rebuild to update.
---
## [0.3.1] - 9/9/2025
### Changes
- Fixed issue where type data required by the API was not included in the published package.
- Added missing server entity components.
- Added the missing `ClientRenderController` class.
- Fixed issue where `blocks.json` was not being processed correctly.
- Fixed issue where a script build error would cause `build --watch` to exit.
- Fixed issue where nested directories with only files ignored by the static watcher (i.e. the behavior_pack/scripts directory which is handled by the script watcher instead) would silently fail and prevent any subsequent directories from being processed.
---
## [0.3.0] - 9/3/2025
### Changes
- Fixed issue where moving/renaming/deleting a directory could cause the watcher to crash.
- Fixed issue where src `sound_definitions.json` contents were being written to `sounds.json` in dist.
- Fixed issue where the version message was identical between local and global installs. Now the update message is appropriate given the scope.
- Fixed issue where an invalid config file would not always print the appropriate error in `watch` mode.
- Added `netherite new item` which creates the files to add a new item to `src`.
- Added `netherite new armor` which creates the files to add a new armor set to `src`.
- Added `netherite new attachable` which creates the files to add a new skeletal attachable to `src`.
- Added `netherite new entity` which creates the files to add a new dummy entity to `src`.
---
## [0.2.5] - 8/25/2025
### Changes
- Fixed JSONC parsing invalidating strings like `"https://example.com"` which caused package importing to fail.
---
## [0.2.4] - 8/19/2025
### Changes
- Changed the subdirectory pattern from using `vanilla/` to represent the base directory. Now base files are treated as vanilla, and `PATH/` directories are sent into the `<Creator>/<Project>` subdirectory structure.
- Added support for publishing to GitHub automatically after using `netherite init` to create a project.
---
## [0.2.3] - 8/19/2025
### Changes
- Fixed issue where log messages generated while a spinner was active would be dropped instead of cached until the spinner completed.
- General logging improvements
- Fixed issue where JSON files with comments could break the build process.
- Fixed issue where `netherite build --watch` could fail when the resources it attempts to copy are busy (i.e. when pasting folders into a project).
---
## [0.2.2] - 7/11/2025
### Changes
- Fixed issue where `backticked` markdown strings where not included in the changelog when publishing Netherite packages.
---
## [0.2.1] - 7/11/2025
### Changes
- Added improved feedback to `netherite package publish`, which will now link to the actual pull request rather than the repo.
- Updated `netherite package create` and `netherite package publish` commands to provide changelog support.
- Update Netherite package frameworks to store versions in a `versions` subfolder rather than stacking versions in the root.
---
## [0.2.0] - 6/30/2025
### Changes
- Added improved feedback to `netherite package publish`, which will now link to the repo's URL after a successful publish.
- Added an `import` option to `netherite.package.json` files which allows an import map configuration when installed.
- Added schema support for `netherite.package.json` files.
- Added `changelog.md`.
---
