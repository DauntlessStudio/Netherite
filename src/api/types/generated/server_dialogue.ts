/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/behavior/dialogue/dialogue.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * A version that tells minecraft what type of data format can be expected when reading this file.
 */
export type FormatVersion = string;
/**
 * Specifies for the translator that additional text component needs to be inserted, this will cause the translator to look for variables in the translation text and replaced them with the corresponding 'With' text component.
 */
export type With = (string | Rawtext1)[];
/**
 * The raw text component, which consists of an array of text components.
 */
export type Rawtext = (string | Translate | Text | Selector | Score)[];

/**
 * Specifies the dialogue scenes.
 */
export interface ServerDialogue {
	format_version: FormatVersion;
	"minecraft:npc_dialogue": NPCDialogue;
}
/**
 * Specifies the dialogue of an npc.
 */
export interface NPCDialogue {
	/**
	 * The different scenes.
	 */
	scenes?: Scene[];
}
/**
 * A single scene specification.
 */
export interface Scene {
	/**
	 * This is where you can create buttons for your NPC.
	 *
	 * @maxItems 6
	 */
	buttons?: Button[];
	/**
	 * This is where you can add or change a name for your NPC dialogue box. This is an optional property that is useful for dynamically changing NPC names.
	 */
	npc_name?: string | RawText;
	/**
	 * This is where you can define which commands will fire when the NPC dialogue box closes.
	 */
	on_close_commands?: string[];
	/**
	 * This is where you can define which commands will fire when the NPC dialogue box opens.
	 */
	on_open_commands?: string[];
	/**
	 * This is the name you will use to call this scene in-game. This is a required property.
	 */
	scene_tag: string;
	/**
	 * This is where you enter the dialogue you want your NPC to display in-game for this scene. You can type the dialogue text directly here or use raw text if you are using a language file. This is an optional property, but without it your NPC dialogue box will be empty.
	 */
	text?: string | RawText;
}
/**
 * This is where you can create buttons for your NPC.
 */
export interface Button {
	/**
	 * Set the text that is going to be displayed on your NPC’s button.
	 */
	name?: string | RawText;
	/**
	 * allows you to add commands which will be run in-game when the button is pressed.
	 */
	commands?: string[];
}
/**
 * A json structure that allows for translations, or go from scores and selectors to text.
 */
export interface RawText {
	rawtext: Rawtext;
}
/**
 * A text component that will attempt to translate the given key through the languages files.
 */
export interface Translate {
	/**
	 * The key to translate.
	 */
	translate: string;
	with?: With;
}
/**
 * Specifies that this 'with' component needs to be processed.
 */
export interface Rawtext1 {
	rawtext?: Rawtext;
}
/**
 * A simple text component, will display the text raw (without processing).
 */
export interface Text {
	/**
	 * The text to display.
	 */
	text: string;
}
/**
 * A text component that turns a selector into text, will usually display like: `Player1, Player2 and Player3`.
 */
export interface Selector {
	/**
	 * The selector to target, for dialogue files, you can use @initiator.
	 */
	selector: string;
}
/**
 * A text component that grabs the score from an given target and turns its value of a specified score.
 */
export interface Score {
	score: Score1;
}
/**
 * The score text component.
 */
export interface Score1 {
	/**
	 * A selector, player name (can be fake), or * to target who is reading the message.
	 */
	name: string;
	/**
	 * The scoreboard objective to retrieve the value of.
	 */
	objective: string;
}
