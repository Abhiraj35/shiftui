"use client";

import { defineSound } from "@web-kits/audio";
import { WebHaptics } from "web-haptics";

import * as audio from "@/audio/core";
import type { FeedbackType } from "@/lib/feedback-types";

type PatchSoundKey = keyof typeof audio._patch.sounds;

const toFeedbackKey = (key: string): string =>
  key.replaceAll(/-([a-z])/g, (_, char: string) => char.toUpperCase());

const patchKeyByFeedback = Object.fromEntries(
  (Object.keys(audio._patch.sounds) as PatchSoundKey[]).map((key) => [
    toFeedbackKey(key),
    key,
  ])
) as Record<string, PatchSoundKey>;

const hapticPresetByType: Partial<Record<FeedbackType, string>> = {
  blur: "light",
  checkbox: "light",
  click: "medium",
  copy: "selection",
  deselect: "light",
  error: "error",
  focus: "light",
  heart: "light",
  hover: "soft",
  keyPress: "light",
  notification: "nudge",
  pop: "medium",
  radio: "medium",
  scrollSnap: "selection",
  select: "selection",
  star: "medium",
  success: "success",
  tabSwitch: "selection",
  tap: "light",
  tick: "selection",
  toggleOff: "light",
  toggleOn: "light",
  warning: "warning",
};

let haptics: WebHaptics | null = null;

const getHaptics = () => {
  haptics ??= new WebHaptics();
  return haptics;
};

export interface PlayFeedbackOptions {
  haptic: boolean;
  hapticsEnabled: boolean;
  sound: FeedbackType;
  soundEnabled: boolean;
}

/**
 * Plays a sound and/or haptic pattern. This module is loaded lazily so the
 * audio + haptics engines never enter the initial client bundle while both
 * preferences are off (the default).
 */
export const playFeedback = ({
  haptic,
  hapticsEnabled,
  sound,
  soundEnabled,
}: PlayFeedbackOptions): void => {
  if (soundEnabled) {
    const patchKey = patchKeyByFeedback[sound];
    if (patchKey) {
      defineSound(audio._patch.sounds[patchKey])();
    }
  }

  if (sound && haptic && hapticsEnabled) {
    void getHaptics().trigger(hapticPresetByType[sound] ?? "light");
  }
};
