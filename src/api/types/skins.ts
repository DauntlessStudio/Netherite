import type * as Generated from "./generated/skins.ts";

/**
 * A single skin in a skin pack. The schema types `texture` as an object, but it is the skin's image file name.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/skins.ts`.
 */
export type Skin = Omit<Generated.Skin, "texture"> & {
    /** The skin's image file name, such as `skin1.png`. */
    texture: string;
};
/** A skin pack's `skins.json`. */
export type Skins = Omit<Generated.Skins, "skins"> & { skins: Skin[] };
