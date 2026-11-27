"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

export const CodeCollapsibleWrapper = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Collapsible>) => {
  const [isOpened, setIsOpened] = useState(false);

  return (
    <Collapsible
      sounds
      open={isOpened}
      onOpenChange={setIsOpened}
      className={cn("group/collapsible relative w-full", className)}
      {...props}
    >
      <CollapsibleContent
        forceMount
        className="relative overflow-hidden data-[state=closed]:max-h-64 data-[state=closed]:[content-visibility:auto] [&>figure]:mt-0 [&>figure]:mx-0!"
      >
        {children}
      </CollapsibleContent>

      {!isOpened && (
        <div className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center pb-3 rounded-b-lg bg-linear-to-t from-code via-code/85 to-transparent">
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              sound="click"
              haptic
              className="shadow-xs"
            >
              Expand code
            </Button>
          </CollapsibleTrigger>
        </div>
      )}

      {isOpened && (
        <div className="flex items-center justify-center py-2.5 bg-code/40 border-t border-border/40 rounded-b-lg">
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              sound="click"
              haptic
              className="text-muted-foreground hover:text-foreground h-7 text-xs"
            >
              Collapse code
            </Button>
          </CollapsibleTrigger>
        </div>
      )}
    </Collapsible>
  );
};
