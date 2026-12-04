/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/general/manifest.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * The minecraft manifest schema.
 */
export type Manifest = ManifestV1Schema | ManifestV2Schema | ManifestV3Schema;
/**
 * A valid UUID v4.
 */
export type AUUIDFormatV4 = string;
/**
 * A version made of 3 numbers.
 */
export type VersionNumbering = [] | [number] | [number, number] | [number, number, number];
/**
 * A semver.org compliant version number.
 */
export type SemanticVersion = string;
/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;

/**
 * The manifest file contains all the basic information about the pack that Minecraft needs to identify it. The tables below contain all the components of the manifest, their individual properties, and what they mean.
 */
export interface ManifestV1Schema {
	/**
	 * This defines the current version of the manifest. Don't change this unless you have a good reason to
	 */
	format_version: number;
	header: Header;
	/**
	 * UNDOCUMENTED: modules.
	 */
	modules?: Modules[];
	/**
	 * These are the different features that the pack makes use of that aren't necessarily enabled by default.
	 */
	dependencies?: Dependencies[];
	capabilities?: Capabilities;
	/**
	 * UNDOCUMENTED: metadata.
	 */
	metadata?: {
		[k: string]: unknown;
	};
}
/**
 * UNDOCUMENTED: header.
 */
export interface Header {
	/**
	 * This is the name of the pack as it appears within Minecraft.
	 */
	name: string;
	/**
	 * This is a short description of the pack. It will appear in the game below the name of the pack. We recommend keeping it to 1-2 lines.
	 */
	description?: string;
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of your pack in the format [majorVersion, minorVersion, revision].
	 */
	version: VersionNumbering | SemanticVersion;
	min_engine_version?: VersionNumbering;
	/**
	 * This is the scope of the pack. This is only for resource packs
	 */
	pack_scope?: "global" | "world" | "any";
	/**
	 * UNDOCUMENTED: lock template options.
	 */
	lock_template_options?: boolean;
	base_game_version?: VersionNumbering;
}
/**
 * UNDOCUMENTED: modules.
 */
export interface Modules {
	/**
	 * This is the type of the module. Can be any of the following: resources, data, client_data, interface, world_template
	 */
	type: "resources" | "data" | "client_data" | "interface" | "world_template" | "skin_pack";
	/**
	 * This is a short description of the module. This is not user-facing at the moment but is a good place to remind yourself why the module is defined
	 */
	description?: string;
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of the module in the same format as the pack's version in the header. This can be used to further identify changes in your pack
	 */
	version: VersionNumbering | SemanticVersion;
}
/**
 * UNDOCUMENTED: dependencies.
 */
export interface Dependencies {
	uuid?: AUUIDFormatV4;
	/**
	 * This is the specific version of the pack that your pack depends on. Should match the version the other pack has in its manifest file
	 */
	version?: VersionNumbering | SemanticVersion;
}
/**
 * These are the different features that the pack makes use of that aren't necessarily enabled by default.
 */
export interface Capabilities {
	/**
	 * Allows HTML files in the pack to be used for custom UI, and scripts in the pack to call and manipulate custom UI.
	 */
	experimental_custom_ui?: boolean;
	/**
	 * Allows the pack to add, change or replace Chemistry functionality.
	 */
	chemistry?: boolean;
}
/**
 * The manifest file contains all the basic information about the pack that Minecraft needs to identify it. The tables below contain all the components of the manifest, their individual properties, and what they mean.
 */
export interface ManifestV2Schema {
	/**
	 * This defines the current version of the manifest. Don't change this unless you have a good reason to
	 */
	format_version: number;
	/**
	 * These are the different features that the pack makes use of that aren't necessarily enabled by default.
	 */
	capabilities?:
		| [
				"raytraced" | "pbr" | "script_eval" | "editorExtension" | "experimental_custom_ui" | "chemistry",
				...("raytraced" | "pbr" | "script_eval" | "editorExtension" | "experimental_custom_ui" | "chemistry")[]
		  ]
		| {
				/**
				 * Allows the pack to add, change or replace Chemistry functionality.
				 */
				chemistry?: boolean;
				/**
				 * Indicates that this pack contains extensions for editing.
				 */
				editorExtension?: boolean;
				/**
				 * Allows HTML files in the pack to be used for custom UI, and scripts in the pack to call and manipulate custom UI.
				 */
				experimental_custom_ui?: boolean;
				/**
				 * Indicates that this pack contains Raytracing Enhanced or Physical Based Materials for rendering.
				 */
				raytraced?: boolean;
		  };
	/**
	 * Section containing definitions for any other packs or modules that are required in order for this manifest.json file to work.
	 */
	dependencies?: (Dependency | Dependency1)[];
	header: Header1;
	/**
	 * Section containing information regarding the type of content that is being brought in.
	 */
	modules?: Module[];
	metadata?: Metadata;
	/**
	 * A list of subpacks that are applied per memory tier.
	 */
	subpacks?: Subpacks[];
}
/**
 * Section containing definitions for any other packs that are required in order for this manifest.json file to work.
 */
export interface Dependency {
	uuid?: AUUIDFormatV4;
	/**
	 * This is the specific version of the pack that your pack depends on. Should match the version the other pack has in its manifest file
	 */
	version?: VersionNumbering | FormatVersion;
}
/**
 * Section containing definitions for any other packs or modules that are required in order for this manifest.json file to work.
 */
export interface Dependency1 {
	/**
	 * This is the name of the module that this pack depends on.
	 */
	module_name?: string;
	/**
	 * This is the specific version of the module that your pack depends on.
	 */
	version?: SemanticVersion | "beta";
}
/**
 * Section containing information regarding the name of the pack, description, and other features that are public facing.
 */
export interface Header1 {
	/**
	 * This option is required for any world templates. This will allow the player to use a random seed when creating a new world from your template.
	 */
	allow_random_seed?: boolean;
	base_game_version?: VersionNumbering;
	/**
	 * This is a short description of the pack. It will appear in the game below the name of the pack. We recommend keeping it to 1-2 lines.
	 */
	description: string;
	/**
	 * This option is required for any world templates. This will lock the player from modifying the options of the world.
	 */
	lock_template_options?: boolean;
	min_engine_version?: VersionNumbering;
	/**
	 * This is the name of the pack as it appears within Minecraft. This is a required field.
	 */
	name: string;
	/**
	 * This is the scope of the pack. This is only for resource packs
	 */
	pack_scope?: "global" | "world" | "any";
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of your pack in the format [majorVersion, minorVersion, revision].
	 */
	version: VersionNumbering | SemanticVersion;
}
/**
 * Section containing information regarding the type of content that is being brought in.
 */
export interface Module {
	/**
	 * This is a short description of the module. This is not user-facing at the moment but is a good place to remind yourself why the module is defined
	 */
	description?: string;
	/**
	 * This is the type of the module.
	 */
	type: "resources" | "data" | "client_data" | "interface" | "world_template" | "javascript" | "script";
	/**
	 * Only present if `type` is `script`. This indicates the language in which scripts are written in the pack. The only supported value is `javascript`.
	 */
	language?: "javascript" | "Javascript";
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of your pack in the format [majorVersion, minorVersion, revision]. The version number is used when importing a pack that has been imported before. The new pack will replace the old one if the version is higher, and ignored if it's the same or lower
	 */
	version: VersionNumbering | SemanticVersion;
	/**
	 * The entry file for the pack's scripts. Requires `type` to be set to `script`.
	 */
	entry?: string;
}
/**
 * Section containing the metadata about the file such as authors and licensing information.
 */
export interface Metadata {
	/**
	 * Name of the author(s) of the pack.
	 */
	authors?: string[];
	generated_with?: GeneratedWith;
	/**
	 * The license of the pack.
	 */
	license?: string;
	/**
	 * The type of product this pack is. This is used to determine how the pack is displayed in the store.
	 */
	product_type?: "" | "addon";
	/**
	 * The home website of your pack.
	 */
	url?: string;
}
/**
 * A list of tools and their version that have modified this pack.
 */
export interface GeneratedWith {
	/**
	 * The tool and the version used to modified this pack.
	 */
	[k: string]: SemanticVersion[];
}
/**
 * A single definition of a subpack.
 */
export interface Subpacks {
	/**
	 * This represents the folder name located in "subpacks" folder. When user select this resolution Minecraft loads the content inside the folder.
	 */
	folder_name: string;
	/**
	 * This is the name of the pack resolution. This lets user know what resolution they are choosing.
	 */
	name: string;
	/**
	 * This creates a requirement on the capacity of memory needed to select the resolution. Each tier increases memory requirement by 256 MB.
	 */
	memory_tier: number;
}
/**
 * The manifest file contains all the basic information about the pack that Minecraft needs to identify it. The tables below contain all the components of the manifest, their individual properties, and what they mean.
 */
export interface ManifestV3Schema {
	/**
	 * This defines the current version of the manifest. Don't change this unless you have a good reason to
	 */
	format_version: number;
	/**
	 * These are the different features that the pack makes use of that aren't necessarily enabled by default.
	 */
	capabilities?:
		| [
				"raytraced" | "pbr" | "script_eval" | "editorExtension" | "experimental_custom_ui" | "chemistry",
				...("raytraced" | "pbr" | "script_eval" | "editorExtension" | "experimental_custom_ui" | "chemistry")[]
		  ]
		| {
				/**
				 * Allows the pack to add, change or replace Chemistry functionality.
				 */
				chemistry?: boolean;
				/**
				 * Indicates that this pack contains extensions for editing.
				 */
				editorExtension?: boolean;
				/**
				 * Allows HTML files in the pack to be used for custom UI, and scripts in the pack to call and manipulate custom UI.
				 */
				experimental_custom_ui?: boolean;
				/**
				 * Indicates that this pack contains Raytracing Enhanced or Physical Based Materials for rendering.
				 */
				raytraced?: boolean;
		  };
	/**
	 * Section containing definitions for any other packs or modules that are required in order for this manifest.json file to work.
	 */
	dependencies?: (Dependency2 | Dependency3)[];
	header: Header2;
	/**
	 * Section containing information regarding the type of content that is being brought in.
	 */
	modules?: Module1[];
	metadata?: Metadata1;
	/**
	 * A list of subpacks that are applied per memory performance tier.
	 */
	subpacks?: Subpacks1[];
	/**
	 * UNDOCUMENTED
	 *
	 * @minItems 1
	 */
	settings?: [
		LabelSetting | SliderSetting | ToggleSetting | DropdownSetting | MultiSelectSetting,
		...(LabelSetting | SliderSetting | ToggleSetting | DropdownSetting | MultiSelectSetting)[]
	];
}
/**
 * Section containing definitions for any other packs that are required in order for this manifest.json file to work.
 */
export interface Dependency2 {
	uuid?: AUUIDFormatV4;
	/**
	 * This is the specific version of the pack that your pack depends on. Should match the version the other pack has in its manifest file
	 */
	version?: VersionNumbering | FormatVersion | SemanticVersion;
}
/**
 * Section containing definitions for any other packs or modules that are required in order for this manifest.json file to work.
 */
export interface Dependency3 {
	/**
	 * This is the name of the module that this pack depends on.
	 */
	module_name?: string;
	/**
	 * This is the specific version of the module that your pack depends on.
	 */
	version?: SemanticVersion | "beta";
}
/**
 * Section containing information regarding the name of the pack, description, and other features that are public facing.
 */
export interface Header2 {
	/**
	 * This option is required for any world templates. This will allow the player to use a random seed when creating a new world from your template.
	 */
	allow_random_seed?: boolean;
	base_game_version?: VersionNumbering;
	/**
	 * This is a short description of the pack. It will appear in the game below the name of the pack. We recommend keeping it to 1-2 lines.
	 */
	description: string;
	/**
	 * This option is required for any world templates. This will lock the player from modifying the options of the world.
	 */
	lock_template_options?: boolean;
	min_engine_version?: SemanticVersion;
	/**
	 * This is the name of the pack as it appears within Minecraft. This is a required field.
	 */
	name: string;
	/**
	 * This is the scope of the pack. This is only for resource packs
	 */
	pack_scope?: "global" | "world" | "any";
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of your pack in the format [majorVersion, minorVersion, revision].
	 */
	version: VersionNumbering | SemanticVersion;
}
/**
 * Section containing information regarding the type of content that is being brought in.
 */
export interface Module1 {
	/**
	 * This is a short description of the module. This is not user-facing at the moment but is a good place to remind yourself why the module is defined
	 */
	description?: string;
	/**
	 * This is the type of the module.
	 */
	type: "resources" | "data" | "client_data" | "interface" | "world_template" | "javascript" | "script";
	/**
	 * Only present if `type` is `script`. This indicates the language in which scripts are written in the pack. The only supported value is `javascript`.
	 */
	language?: "javascript" | "Javascript";
	uuid: AUUIDFormatV4;
	/**
	 * This is the version of your pack in the format [majorVersion, minorVersion, revision]. The version number is used when importing a pack that has been imported before. The new pack will replace the old one if the version is higher, and ignored if it's the same or lower
	 */
	version: VersionNumbering | SemanticVersion;
	/**
	 * The entry file for the pack's scripts. Requires `type` to be set to `script`.
	 */
	entry?: string;
}
/**
 * Section containing the metadata about the file such as authors and licensing information.
 */
export interface Metadata1 {
	/**
	 * Name of the author(s) of the pack.
	 */
	authors?: string[];
	generated_with?: GeneratedWith1;
	/**
	 * The license of the pack.
	 */
	license?: string;
	/**
	 * The type of product this pack is. This is used to determine how the pack is displayed in the store.
	 */
	product_type?: "" | "addon";
	/**
	 * The home website of your pack.
	 */
	url?: string;
}
/**
 * A list of tools and their version that have modified this pack.
 */
export interface GeneratedWith1 {
	/**
	 * The tool and the version used to modified this pack.
	 */
	[k: string]: SemanticVersion[];
}
/**
 * A single definition of a subpack.
 */
export interface Subpacks1 {
	/**
	 * This represents the folder name located in "subpacks" folder. When user select this resolution Minecraft loads the content inside the folder.
	 */
	folder_name: string;
	/**
	 * This is the name of the pack resolution. This lets user know what resolution they are choosing.
	 */
	name: string;
	/**
	 * This creates a requirement on the capacity of memory needed to select the resolution. Each tier increases memory requirement by 256 MB.
	 */
	memory_performance_tier: number;
}
/**
 * UNDOCUMENTED
 */
export interface LabelSetting {
	/**
	 * UNDOCUMENTED
	 */
	text: string;
	/**
	 * UNDOCUMENTED
	 */
	type: "label";
}
export interface SliderSetting {
	/**
	 * UNDOCUMENTED
	 */
	default: number;
	/**
	 * UNDOCUMENTED
	 */
	max: number;
	/**
	 * UNDOCUMENTED
	 */
	min: number;
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 */
	step: number;
	/**
	 * UNDOCUMENTED
	 */
	text: string;
	/**
	 * UNDOCUMENTED
	 */
	type: "slider";
}
export interface ToggleSetting {
	/**
	 * UNDOCUMENTED
	 */
	default: boolean;
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 */
	text: string;
	/**
	 * UNDOCUMENTED
	 */
	type: "toggle";
}
export interface DropdownSetting {
	/**
	 * UNDOCUMENTED
	 */
	default: string;
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 *
	 * @minItems 2
	 */
	options: [DropdownOption, DropdownOption, ...DropdownOption[]];
	/**
	 * UNDOCUMENTED
	 */
	text: string;
	/**
	 * UNDOCUMENTED
	 */
	type: "dropdown";
}
/**
 * UNDOCUMENTED
 */
export interface DropdownOption {
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 */
	text: string;
}
export interface MultiSelectSetting {
	/**
	 * UNDOCUMENTED
	 */
	defaults?: string;
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 *
	 * @minItems 2
	 */
	options: [MultiSelectOption, MultiSelectOption, ...MultiSelectOption[]];
	/**
	 * UNDOCUMENTED
	 */
	text: string;
	/**
	 * When set will display the text in the selection dropdown of the multiselect in the pack settings UI. When not set, the currently selected items will be shown instead.
	 */
	selection_text?: string;
	/**
	 * UNDOCUMENTED
	 */
	type: "multiselect";
}
/**
 * UNDOCUMENTED
 */
export interface MultiSelectOption {
	/**
	 * UNDOCUMENTED
	 */
	name: string;
	/**
	 * UNDOCUMENTED
	 */
	text: string;
}
