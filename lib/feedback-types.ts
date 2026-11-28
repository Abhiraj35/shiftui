import type * as audio from "@/audio/core";

type PatchSoundKey = keyof typeof audio._patch.sounds;

type KebabToCamel<K extends string> = K extends `${infer A}-${infer B}`
  ? `${A}${Capitalize<KebabToCamel<B>>}`
  : K;

/**
 * Every sound exposed by the generated audio patch, converted from the
 * kebab-case patch keys to camelCase.
 */
export type FeedbackType = {
  [K in PatchSoundKey]: KebabToCamel<K>;
}[PatchSoundKey];
