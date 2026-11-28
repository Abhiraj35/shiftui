"use client";

import { forwardRef } from "react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useIsMac } from "@/hooks/use-is-mac";
import { cn } from "@/lib/utils";

/**
 * Lightweight command-menu trigger. Kept separate from the dialog/cmdk code
 * so the header can render (and hydrate) it without downloading the search
 * implementation.
 */
export const CommandMenuTrigger = forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, ...props }, ref) => {
  const isMac = useIsMac();

  return (
    <Button
      ref={ref}
      variant="secondary"
      className={cn(
        "bg-surface text-surface-foreground/60 dark:bg-card relative h-8 w-full justify-start pl-2.5 font-normal shadow-none sm:pr-12 md:w-40 lg:w-56 xl:w-64",
        className
      )}
      {...props}
    >
      <span className="hidden lg:inline-flex">Search documentation...</span>
      <span className="inline-flex lg:hidden">Search...</span>
      <div className="absolute top-1.5 right-1.5 hidden gap-1 sm:flex">
        <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
        <Kbd className="aspect-square">K</Kbd>
      </div>
    </Button>
  );
});

CommandMenuTrigger.displayName = "CommandMenuTrigger";
