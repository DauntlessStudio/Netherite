import type * as Generated from "./generated/server_biome.ts";
import type { Override } from "./open.ts";

/** A block: an identifier, or `{ name, states }`. */
export type ServerBiomeBlock = Generated.BlockReference;

/** The blocks and sea floor depth shared by the Overworld surface builders. */
export type ServerBiomeSurfaceMaterials = Required<Generated.Materials> & {
    /** How far below the water level the sea floor is. */
    sea_floor_depth: number;
};

/** A builder that picks blocks from ranges of a noise. */
export type ServerBiomeNoiseGradientBuilder = { type: "minecraft:noise_gradient" } & Generated.Builder;

/**
 * The `builder` of `minecraft:surface_builder`, chosen by `type`. Defined here because the generated type loses
 * `type`, and the schema doesn't list `minecraft:noise_gradient`, which vanilla also uses for surfaces.
 */
export type ServerBiomeSurfaceBuilder =
    | { type: "minecraft:overworld" | "minecraft:frozen_ocean" } & ServerBiomeSurfaceMaterials
    | { type: "minecraft:swamp"; max_puddle_depth_below_sea_level: number } & ServerBiomeSurfaceMaterials
    | {
        type: "minecraft:mesa";
        clay_material: ServerBiomeBlock;
        hard_clay_material: ServerBiomeBlock;
        bryce_pillars: boolean;
        has_forest: boolean;
    } & ServerBiomeSurfaceMaterials
    | {
        type: "minecraft:capped";
        ceiling_materials: ServerBiomeBlock[];
        floor_materials: ServerBiomeBlock[];
        sea_material: ServerBiomeBlock;
        foundation_material: ServerBiomeBlock;
        beach_material?: ServerBiomeBlock;
    }
    | { type: "minecraft:the_end" }
    | ServerBiomeNoiseGradientBuilder;

/** The `components` of a biome. */
export type ServerBiomeComponents = Override<Generated.Components, {
    /** Controls the materials used for terrain generation. */
    "minecraft:surface_builder"?: { builder: ServerBiomeSurfaceBuilder };
    /** A surface builder for biomes underneath the Overworld's surface. */
    "minecraft:subsurface_builder"?: { builder: ServerBiomeNoiseGradientBuilder };
}>;

/**
 * A biome file (`BP/biomes/*.biome.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_biome.ts`.
 */
export interface ServerBiomeStrict {
    format_version: string;
    "minecraft:biome": {
        description: Generated.BiomeDescription;
        components: ServerBiomeComponents;
    };
}
/** A biome file in which `format_version` and `components` may be left out, and `description` in a `modify()` call. */
export interface ServerBiomeLoose {
    /** Defaults to the project's `format_version`. */
    format_version?: string;
    "minecraft:biome": {
        description?: Generated.BiomeDescription;
        components?: ServerBiomeComponents;
    };
}
