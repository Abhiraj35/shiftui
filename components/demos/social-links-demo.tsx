"use client";

import { useDialKit } from "dialkit";

import type {
  AnimationFlavor,
  DottedBorderWeight,
  HoverCardPlacement,
  HoverCardVariant,
} from "@/registry/new-york/social-links";
import { SocialLinks } from "@/registry/new-york/social-links";

export const SocialLinksDemo = () => {
  const controls = useDialKit(
    "Social Links",
    {
      animationFlavor: {
        default: "silky",
        options: ["silky", "spring", "origami", "crisp"],
        type: "select",
      },
      cardVariant: {
        default: "architectural",
        options: ["architectural", "editorial", "glass", "metrics", "compact"],
        type: "select",
      },
      disableHoverCard: false,
      dottedWeight: {
        default: "medium",
        options: ["medium", "fine", "spaced"],
        type: "select",
      },
      gap: [8, 4, 28, 2],
      placement: {
        default: "top",
        options: ["top", "bottom"],
        type: "select",
      },
      scale: [1, 0.7, 1.3, 0.05],
      showCornerMarks: true,
      surface: {
        default: "light",
        options: ["light", "dark"],
        type: "select",
      },
    },
    { id: "social-links" }
  );

  return (
    <div className="flex items-center justify-center pt-28 pb-10 sm:pt-32 sm:pb-12">
      <div
        className="transition-transform duration-150"
        style={{
          transform: `scale(${controls.scale})`,
        }}
      >
        <div style={{ gap: `${controls.gap}px` }} className="flex items-center">
          <SocialLinks
            variant={controls.cardVariant as HoverCardVariant}
            animationFlavor={controls.animationFlavor as AnimationFlavor}
            dottedWeight={controls.dottedWeight as DottedBorderWeight}
            placement={controls.placement as HoverCardPlacement}
            theme={controls.surface as "light" | "dark"}
            showCornerMarks={controls.showCornerMarks}
            disableHoverCard={controls.disableHoverCard}
          />
        </div>
      </div>
    </div>
  );
};
