import * as React from "react";

import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Tones                                                                     */
/*  Full class strings on purpose: Tailwind can't detect dynamic class names. */
/*  Uses Tailwind v4 `bg-linear-to-b`. On v3, replace with `bg-gradient-to-b`. */
/* -------------------------------------------------------------------------- */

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
  sky: { frame: "ring-offset-sky-500", gradient: "from-sky-400 to-sky-600" },
  violet: {
    frame: "ring-offset-violet-500",
    gradient: "from-violet-400 to-violet-600",
  },
} as const;

type SocialTone = keyof typeof tones;

/* -------------------------------------------------------------------------- */
/*  Icons                                                                     */
/* -------------------------------------------------------------------------- */

const iconClass = "shrink-0 stroke-[2.3] drop-shadow-md drop-shadow-black/40";

const LinkedInIcon = () => (
  <svg
    viewBox="4 4 16 16"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <g strokeWidth="1.55">
      <path d="M8 11v5" />
      <path d="M8 8v.01" />
      <path d="M12 16v-5" />
      <path d="M16 16v-3a2 2 0 1 0 -4 0" />
    </g>
  </svg>
);

const GitHubIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" />
  </svg>
);

const XIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
    <path d="M8 3v4" />
    <path d="M16 3v4" />
    <path d="M4 11h16" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/*  Data                                                                      */
/* -------------------------------------------------------------------------- */

interface SocialLink {
  /** Used as the accessible name (aria-label). */
  label: string;
  href: string;
  icon: React.ReactNode;
  tone?: SocialTone;
}

const defaultSocialLinks: SocialLink[] = [
  {
    href: "https://linkedin.com/in/",
    icon: <LinkedInIcon />,
    label: "LinkedIn",
    tone: "blue",
  },
  {
    href: "https://github.com/",
    icon: <GitHubIcon />,
    label: "GitHub",
    tone: "neutral",
  },
  {
    href: "https://x.com/",
    icon: <XIcon />,
    label: "X",
    tone: "dark",
  },
  {
    href: "https://cal.com/",
    icon: <CalendarIcon />,
    label: "Book a call",
    tone: "emerald",
  },
];

/* -------------------------------------------------------------------------- */
/*  Components                                                                */
/* -------------------------------------------------------------------------- */

type SocialLinkButtonProps = Omit<
  React.ComponentProps<"a">,
  "children" | "href"
> &
  SocialLink;

const SocialLinkButton = ({
  label,
  href,
  icon,
  tone = "neutral",
  className,
  ...props
}: SocialLinkButtonProps) => (
  <a
    data-slot="social-link"
    href={href}
    target="_blank"
    rel="noreferrer noopener"
    aria-label={label}
    className={cn(
      "relative inline-flex size-7.5 shrink-0 items-center justify-center rounded-sm bg-linear-to-b text-white shadow-md",
      "transition-[scale,filter] duration-150 ease-out active:scale-[0.96]",
      "[@media(hover:hover)_and_(pointer:fine)]:hover:brightness-110",
      "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      tones[tone].gradient,
      className
    )}
    {...props}
  >
    {icon}
    {/* Frame: ring-offset-2 paints a 2px border outside the button in the
        tone's color; the inset white ring is the inner highlight. Don't remove. */}
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-sm ring-1 ring-inset ring-white/20 ring-offset-2",
        tones[tone].frame
      )}
    />
  </a>
);

interface SocialLinksProps extends React.ComponentProps<"div"> {
  /** Defaults to LinkedIn / GitHub / X / Book a call. */
  links?: SocialLink[];
}

const SocialLinks = ({
  links = defaultSocialLinks,
  className,
  ...props
}: SocialLinksProps) => (
  <div
    data-slot="social-links"
    className={cn(
      "relative flex items-center gap-2 max-[404px]:justify-between",
      className
    )}
    {...props}
  >
    {links.map((link) => (
      <SocialLinkButton key={link.href} {...link} />
    ))}
  </div>
);

export {
  SocialLinks,
  SocialLinkButton,
  defaultSocialLinks,
  LinkedInIcon,
  GitHubIcon,
  XIcon,
  CalendarIcon,
  type SocialLink,
  type SocialLinksProps,
};
