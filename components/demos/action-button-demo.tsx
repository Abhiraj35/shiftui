"use client";

import { useDialKit } from "dialkit";
import { Heart, Plus, Share2, Sparkles, Volume2 } from "lucide-react";

import type { ActionButtonTone } from "@/registry/new-york/action-button";
import { ActionButton } from "@/registry/new-york/action-button";

const iconMap = {
  Heart,
  Plus,
  Share: Share2,
  Sparkles,
  Volume: Volume2,
};

export const ActionButtonDemo = () => {
  const controls = useDialKit(
    "Action Button",
    {
      disabled: false,
      icon: {
        default: "Heart",
        options: ["Heart", "Plus", "Sparkles", "Share", "Volume"],
        type: "select",
      },
      iconSize: [16, 12, 24, 1],
      scale: [1, 0.7, 1.4, 0.05],
      tone: {
        default: "rose",
        options: [
          "rose",
          "blue",
          "violet",
          "emerald",
          "amber",
          "sky",
          "dark",
          "neutral",
        ],
        type: "select",
      },
    },
    { id: "action-button" }
  );

  const SelectedIcon = iconMap[controls.icon as keyof typeof iconMap] ?? Heart;

  return (
    <div className="flex items-center justify-center py-6">
      <div
        className="flex items-center gap-4 transition-transform duration-150"
        style={{ transform: `scale(${controls.scale})` }}
      >
        <ActionButton
          icon={<SelectedIcon size={controls.iconSize} />}
          label="Interactive Demo"
          tone={controls.tone as ActionButtonTone}
          disabled={controls.disabled}
        />
        <ActionButton
          icon={<Plus size={controls.iconSize} />}
          label="Add item"
          tone="blue"
          disabled={controls.disabled}
        />
        <ActionButton
          icon={<Sparkles size={controls.iconSize} />}
          label="Enhance"
          tone="violet"
          disabled={controls.disabled}
        />
      </div>
    </div>
  );
};
