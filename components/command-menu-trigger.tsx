"use client";

import { SearchIcon } from "lucide-react";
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
      variant="ghost"
      className={cn(
        "mat-well relative h-9 w-full justify-start gap-2 rounded-[9px] pl-3 pr-10 text-[12.5px] font-normal text-muted-foreground shadow-none hover:bg-transparent hover:text-[var(--int-ink)]",
        className
      )}
      {...props}
    >
      <SearchIcon className="size-3.5 shrink-0" />
      <span className="hidden lg:inline-flex">Search documentation...</span>
      <span className="inline-flex lg:hidden">Search...</span>
      <div className="absolute top-1/2 right-1.5 hidden -translate-y-1/2 gap-0.5 sm:flex">
        <Kbd className="h-4 min-w-4 rounded-[4px] px-0.5 text-[10px]">
          {isMac ? "⌘" : "Ctrl"}
        </Kbd>
        <Kbd className="aspect-square h-4 min-w-4 rounded-[4px] px-0 text-[10px]">
          K
        </Kbd>
      </div>
    </Button>
  );
});

CommandMenuTrigger.displayName = "CommandMenuTrigger";
