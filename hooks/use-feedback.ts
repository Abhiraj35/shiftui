"use client";

import { useCallback } from "react";

import { useHapticsEnabled } from "@/hooks/use-haptic-toggle";
import { useSoundEnabled } from "@/hooks/use-sound-toggle";
import type { FeedbackType } from "@/lib/feedback-types";

export type { FeedbackType } from "@/lib/feedback-types";

export interface UseFeedbackOptions {
  sound?: FeedbackType;
  haptic?: boolean;
}

/**
 * Returns a stable callback that plays the configured feedback.
 *
 * The audio and haptics engines are imported on demand, so they stay out of
 * the initial bundle until a visitor actually turns feedback on and
 * interacts with the UI.
 */
export const useFeedback = ({ sound, haptic = true }: UseFeedbackOptions) => {
  const [soundEnabled] = useSoundEnabled();
  const [hapticsEnabled] = useHapticsEnabled();

  return useCallback(() => {
    if (!sound) {
      return;
    }

    const shouldPlaySound = soundEnabled;
    const shouldPlayHaptic = haptic && hapticsEnabled;

    if (!(shouldPlaySound || shouldPlayHaptic)) {
      return;
    }

    const play = async (): Promise<void> => {
      const { playFeedback } = await import("@/lib/feedback-engine");
      playFeedback({
        haptic,
        hapticsEnabled: shouldPlayHaptic,
        sound,
        soundEnabled: shouldPlaySound,
      });
    };

    void play();
  }, [sound, haptic, soundEnabled, hapticsEnabled]);
};
