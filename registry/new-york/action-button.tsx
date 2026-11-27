import * as React from "react";

import { cn } from "@/lib/utils";

const tones = {
  amber: {
    frame: "ring-offset-amber-500",
    gradient: "from-amber-400 to-amber-600",
  },
  blue: {
    frame: "ring-offset-blue-500",
    gradient: "from-blue-400 to-blue-600",
  },
  dark: {
    frame: "ring-offset-neutral-900",
    gradient: "from-neutral-800 to-neutral-950",
  },
  emerald: {
    frame: "ring-offset-emerald-500",
    gradient: "from-emerald-400 to-emerald-600",
  },
  neutral: {
    frame: "ring-offset-neutral-700",
    gradient: "from-neutral-600 to-neutral-800",
  },
  rose: {
    frame: "ring-offset-rose-500",
    gradient: "from-rose-400 to-rose-600",
  },
  sky: {
    frame: "ring-offset-sky-500",
    gradient: "from-sky-400 to-sky-600",
  },
  violet: {
    frame: "ring-offset-violet-500",
    gradient: "from-violet-400 to-violet-600",
  },
} as const;

type ActionButtonTone = keyof typeof tones;

interface ActionButtonProps extends Omit<
  React.ComponentProps<"button">,
  "aria-label" | "children"
> {
  /** The icon or custom SVG rendered inside the button. */
  icon: React.ReactNode;
  /** Accessible name announced by assistive technology. */
  label: string;
  /** Gradient and frame color. */
  tone?: ActionButtonTone;
}

const ActionButton = ({
  icon,
  label,
  tone = "neutral",
  className,
  type = "button",
  ...props
}: ActionButtonProps) => (
  <button
    data-slot="action-button"
    type={type}
    aria-label={label}
    className={cn(
      "relative inline-flex size-7.5 shrink-0 items-center justify-center rounded-sm bg-linear-to-b text-white shadow-md",
      "transition-[scale,filter] duration-150 ease-out active:scale-[0.96]",
      "[@media(hover:hover)_and_(pointer:fine)]:hover:brightness-110",
      "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:pointer-events-none disabled:opacity-50",
      tones[tone].gradient,
      className
    )}
    {...props}
  >
    {icon}
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-sm ring-1 ring-inset ring-white/20 ring-offset-2",
        tones[tone].frame
      )}
    />
  </button>
);

export {
  ActionButton,
  tones as actionButtonTones,
  type ActionButtonProps,
  type ActionButtonTone,
};
