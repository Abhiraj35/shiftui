"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useFeedback } from "@/hooks/use-feedback";
import { cn } from "@/lib/utils";

export const MainNav = ({
  items,
  className,
  ...props
}: React.ComponentProps<"nav"> & {
  items: { href: string; label: string }[];
}) => {
  const pathname = usePathname();
  const playClick = useFeedback({ sound: "click" });

  // Prefer the most specific route so nested component pages highlight
  // "Components" rather than the broader "Docs" entry.
  const activeHref = items
    .toSorted((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    )?.href;

  return (
    <nav
      className={cn(
        "mat-well flex items-center gap-0.5 rounded-[10px] p-0.5",
        className
      )}
      {...props}
    >
      {items.map((item) => {
        const active = item.href === activeHref;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={playClick}
            className={cn(
              "press flex h-7 items-center rounded-[8px] px-3 text-[12.5px] font-medium text-muted-foreground outline-none transition-colors hover:text-[var(--int-ink)] focus-visible:ring-2 focus-visible:ring-ring/50",
              active && "mat-cap text-[var(--int-ink)]"
            )}
            transitionTypes={["nav-forward"]}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};
