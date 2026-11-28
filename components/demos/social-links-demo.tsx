"use client";

import { useDialKit } from "dialkit";

import { SocialLinks } from "@/registry/new-york/social-links";

export const SocialLinksDemo = () => {
  const controls = useDialKit(
    "Social Links",
    {
      gap: [8, 4, 28, 2],
      scale: [1, 0.7, 1.3, 0.05],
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
          <SocialLinks />
        </div>
      </div>
    </div>
  );
};
