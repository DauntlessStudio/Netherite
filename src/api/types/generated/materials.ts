/**
 * GENERATED FILE, DO NOT EDIT. Regenerate with `deno task schemas`.
 *
 * Source: https://github.com/Blockception/Minecraft-bedrock-json-schemas/blob/7cbdafc90a7b71cde9973d1f94f551ba2b406c19/source/resource/materials/materials.json
 * The schemas are Copyright (c) Blockception Ltd, licensed under the BSD-3-Clause license.
 * Descriptions originate from Microsoft's Minecraft Creator documentation (CC-BY-4.0 / MIT).
 */
/* eslint-disable */
// deno-lint-ignore-file

/**
 * UNDOCUMENTED.
 */
export type FailOperation = "Keep" | "Replace";
/**
 * UNDOCUMENTED.
 */
export type Defines = (
	| "ALLOW_FADE"
	| "ALPHA_TEST"
	| "ALWAYS_LIT"
	| "ARRAY_TEXTURE_0"
	| "AS_ENTITY_RENDERER"
	| "ATLAS_TEXTURE"
	| "BLEND"
	| "BLUR_STEPS 1"
	| "BLUR_STEPS 10"
	| "BLUR_STEPS 11"
	| "BLUR_STEPS 12"
	| "BLUR_STEPS 2"
	| "BLUR_STEPS 3"
	| "BLUR_STEPS 4"
	| "BLUR_STEPS 5"
	| "BLUR_STEPS 6"
	| "BLUR_STEPS 7"
	| "BLUR_STEPS 8"
	| "BLUR_STEPS 9"
	| "Blending"
	| "COLOR_BASED"
	| "COLOR_FROMTEX"
	| "COLOR_MULTIPLIER"
	| "COLOR_SECOND_TEXTURE"
	| "COMFORT_MODE"
	| "DISABLE_TINTING"
	| "DisableCulling"
	| "EFFECTS_OFFSET"
	| "ENABLE_CURRENT_ALPHA_MULTIPLY"
	| "ENABLE_FOG"
	| "ENABLE_LIGHT"
	| "ENABLE_VERTEX_TINT_MASK"
	| "END_PORTAL"
	| "FANCY"
	| "FLIP_OCCLUSION"
	| "FOG"
	| "FORCE_DEPTH_ZERO"
	| "GLINT"
	| "GRADIENT_2PT"
	| "GRADIENT_3PTSYMM"
	| "GRADIENT_FROMTEX"
	| "GRADIENT_LINEAR"
	| "GRADIENT_RADIAL"
	| "HAS_MASK"
	| "IGNORE_CURRENTCOLOR"
	| "INVENTORY"
	| "ITEM_IN_HAND"
	| "LINE_STRIP"
	| "LOW_PRECISION"
	| "MASKED_MULTITEXTURE"
	| "MSDF"
	| "MULTIPLICATIVE_TINT"
	| "MULTIPLICATIVE_TINT_COLOR"
	| "MULTI_COLOR_TINT"
	| "NO_OCCLUSION"
	| "NO_TEXTURE"
	| "NO_VARIETY"
	| "SEASONS"
	| "SEASONS_FAR"
	| "SMOOTH"
	| "SNOW"
	| "STEREO_LEFT_EYE_ONLY"
	| "TEXEL_AA"
	| "TINTED"
	| "TINTED_ALPHA_TEST"
	| "UI_ENTITY"
	| "USE_COLOR_BLEND"
	| "USE_COLOR_MASK"
	| "USE_EMISSIVE"
	| "USE_LIGHTING"
	| "USE_MASK"
	| "USE_MULTITEXTURE"
	| "USE_ONLY_EMISSIVE"
	| "USE_OVERLAY"
	| "USE_SKINNING"
	| "USE_STEREO_TEXTURE_ARRAY"
	| "USE_UV_ANIM"
	| "WINDOWSMR_MAGICALPHA"
)[];
/**
 * UNDOCUMENTED.
 */
export type SamplerStates = SampleState[];
/**
 * UNDOCUMENTED.
 */
export type States = (
	| "Blending"
	| "DisableAlphaWrite"
	| "DisableColorWrite"
	| "DisableCulling"
	| "DisableDepthTest"
	| "DisableDepthWrite"
	| "EnableAlphaToCoverage"
	| "EnableStencilTest"
	| "InvertCulling"
	| "StencilWrite"
)[];
/**
 * UNDOCUMENTED.
 */
export type VertexFields = VertexField[];
/**
 * UNDOCUMENTED.
 */
export type Variants = Variant[];

/**
 * A collection of material specifications for the render engine of minecraft.
 */
export interface Materials {
	materials: Materials1;
}
/**
 * The collection of materials, each property key is the identification key of the material, and what it implements if : are used.
 */
export interface Materials1 {
	/**
	 * UNDOCUMENTED.
	 */
	version: "1.0.0";
	[k: string]: MaterialDefinitions | "1.0.0" | undefined;
}
/**
 * UNDOCUMENTED.
 */
export interface MaterialDefinitions {
	/**
	 * UNDOCUMENTED.
	 */
	alphaDst?: "DestColor" | "OneMinusSrcAlpha";
	backFace?: Face;
	/**
	 * UNDOCUMENTED.
	 */
	blendDst?: "SourceAlpha" | "OneMinusSrcAlpha" | "OneMinusSrcColor" | "SourceColor" | "Zero" | "One";
	/**
	 * UNDOCUMENTED.
	 */
	blendSrc?: "DestColor" | "One" | "OneMinusDestColor" | "SourceAlpha" | "SourceColor";
	defines?: Defines;
	"+defines"?: Defines;
	"-defines"?: Defines;
	/**
	 * UNDOCUMENTED.
	 */
	depthBias?: number;
	/**
	 * UNDOCUMENTED.
	 */
	depthBiasOGL?: number;
	/**
	 * UNDOCUMENTED.
	 */
	depthFunc?: "LessEqual" | "Always" | "Equal";
	/**
	 * UNDOCUMENTED.
	 */
	fragmentShader?: string;
	frontFace?: Face;
	/**
	 * UNDOCUMENTED, think its a boolean value as a number, so 1 and 0????.
	 */
	isAnimatedTexture?: number;
	/**
	 * UNDOCUMENTED.
	 */
	msaaSupport?: "Both" | "MSAA" | "NonMSAA";
	/**
	 * UNDOCUMENTED.
	 */
	primitiveMode?: "Line";
	samplerStates?: SamplerStates;
	"+samplerStates"?: SamplerStates;
	/**
	 * UNDOCUMENTED.
	 */
	slopeScaledDepthBias?: number;
	/**
	 * UNDOCUMENTED.
	 */
	slopeScaledDepthBiasOGL?: number;
	states?: States;
	"+states"?: States;
	"-states"?: States;
	/**
	 * UNDOCUMENTED.
	 */
	stencilRef?: number;
	/**
	 * UNDOCUMENTED.
	 */
	stencilRefOverride?: number;
	/**
	 * UNDOCUMENTED.
	 */
	stencilReadMask?: number;
	/**
	 * UNDOCUMENTED.
	 */
	stencilWriteMask?: number;
	variants?: Variants;
	"+variants"?: Variants;
	vertexFields?: VertexFields;
	/**
	 * UNDOCUMENTED.
	 */
	vertexShader?: string;
	/**
	 * UNDOCUMENTED.
	 */
	vrGeometryShader?: string;
}
/**
 * UNDOCUMENTED.
 */
export interface Face {
	stencilDepthFailOp?: FailOperation;
	stencilFailOp?: FailOperation;
	/**
	 * UNDOCUMENTED.
	 */
	stencilFunc?: "Always" | "Equal" | "NotEqual";
	/**
	 * UNDOCUMENTED.
	 */
	stencilPass?: "Replace";
	stencilPassOp?: FailOperation;
}
/**
 * UNDOCUMENTED.
 */
export interface SampleState {
	/**
	 * UNDOCUMENTED.
	 */
	samplerIndex?: number;
	/**
	 * UNDOCUMENTED.
	 */
	textureFilter?: "Point" | "Bilinear" | "TexelAA";
	/**
	 * UNDOCUMENTED.
	 */
	textureWrap?: "Repeat" | "Clamp";
}
/**
 * UNDOCUMENTED.
 */
export interface Variant {
	[k: string]: VariantItem;
}
/**
 * UNDOCUMENTED.
 */
export interface VariantItem {
	"+defines"?: Defines;
	vertexFields?: VertexFields;
	states?: States;
	"+states"?: States;
	"-states"?: States;
}
/**
 * UNDOCUMENTED.
 */
export interface VertexField {
	/**
	 * UNDOCUMENTED.
	 */
	field?: string;
}
