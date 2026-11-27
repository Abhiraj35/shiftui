"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDialPanel } from "@/hooks/use-dial-panel";
import { cn } from "@/lib/utils";

interface ComponentPreviewToolbarProps {
  name?: string;
  title?: string;
  tunable?: boolean;
}

export const ComponentPreviewToolbar = ({
  name,
  title,
  tunable = true,
}: ComponentPreviewToolbarProps) => {
  const { isOpen, isRegistered, toggle, reset } = useDialPanel(name);

  const showTuneButton = tunable && (isRegistered || !!name);

  return (
    <div
      data-slot="preview-toolbar"
      className="relative z-10 flex items-center justify-between rounded-t-lg border-b border-border/60 bg-muted/40 px-3 py-2 text-xs"
    >
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground font-medium capitalize">
          {title ?? (name ? name.replaceAll("-", " ") : "Preview")}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {showTuneButton && (
          <>
            {isRegistered && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    sound="click"
                    haptic
                    onClick={reset}
                    className="size-7 text-muted-foreground hover:text-foreground"
                    aria-label="Reset parameters to defaults"
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Reset parameters</TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isOpen ? "default" : "outline"}
                  size="sm"
                  sound="click"
                  haptic
                  onClick={toggle}
                  className={cn(
                    "h-7 gap-1.5 px-2.5 text-xs font-medium transition-all",
                    isOpen
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-background/80 hover:bg-accent text-foreground hover:text-accent-foreground"
                  )}
                  aria-label={
                    isOpen
                      ? "Close live controls panel"
                      : "Open live controls with DialKit"
                  }
                >
                  <SlidersHorizontal className="size-3.5" />
                  <span>Tune</span>
                  {isOpen && (
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                {isOpen ? "Close controls" : "Tune with DialKit"}
              </TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </div>
  );
};
