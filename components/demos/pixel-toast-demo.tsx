"use client";

import { useDialKit } from "dialkit";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

import {
  PixelToast,
  pixelToastPresets,
  usePixelToastPreset,
} from "@/registry/new-york/pixel-toast";
import type { PixelToastTone } from "@/registry/new-york/pixel-toast";

export const PixelToastDemo = () => {
  const controls = useDialKit(
    "Pixel Toast",
    {
      dismissible: true,
      preset: {
        default: "Changes saved",
        options: pixelToastPresets.map((preset) => preset.label),
        type: "select",
      },
      showLayers: true,
      showProgress: true,
    },
    { id: "pixel-toast" }
  );
  const selectedIndex = pixelToastPresets.findIndex(
    (preset) => preset.label === controls.preset
  );
  const preset = usePixelToastPreset(selectedIndex);
  const [isVisible, setIsVisible] = useState(true);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const showToast = () => {
    setStartedAt(Date.now());
    setIsVisible(true);
  };

  return (
    <div className="flex min-h-52 w-full flex-col items-center justify-center gap-5 px-4 py-8">
      <div className="flex min-h-[104px] w-full items-center justify-center">
        {isVisible ? (
          <PixelToast
            key={startedAt}
            title={preset.title}
            description={preset.description}
            tone={preset.tone as PixelToastTone}
            icon={preset.icon}
            action={preset.action}
            duration={preset.duration}
            startedAt={startedAt}
            dismissible={controls.dismissible}
            onDismiss={() => setIsVisible(false)}
            showProgress={controls.showProgress}
            showLayers={controls.showLayers}
          />
        ) : (
          <button
            type="button"
            onClick={showToast}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Show toast
          </button>
        )}
      </div>
    </div>
  );
};
