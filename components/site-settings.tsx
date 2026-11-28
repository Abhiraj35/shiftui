"use client";

import { SettingsIcon } from "lucide-react";
import { useRef, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";

import type { VibrateIconHandle } from "@/components/animated-icons/vibrate";
import { VibrateIcon } from "@/components/animated-icons/vibrate";
import type { Volume2IconHandle } from "@/components/animated-icons/volume-2";
import { Volume2Icon } from "@/components/animated-icons/volume-2";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Toggle } from "@/components/ui/toggle";
import { useHapticsEnabled } from "@/hooks/use-haptic-toggle";
import { useIsMac } from "@/hooks/use-is-mac";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSoundEnabled } from "@/hooks/use-sound-toggle";

export const SiteSettings = () => {
  const volumeIconRef = useRef<Volume2IconHandle>(null);
  const vibrateIconRef = useRef<VibrateIconHandle>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const isMac = useIsMac();
  const [soundEnabled, setSoundEnabled] = useSoundEnabled();
  const [hapticsEnabled, setHapticsEnabled] = useHapticsEnabled();

  useHotkeys(
    "meta+s, ctrl+s",
    () => {
      setSoundEnabled((prev) => !prev);
    },
    { preventDefault: true }
  );

  useHotkeys(
    "meta+h, ctrl+h",
    () => {
      setHapticsEnabled((prev) => !prev);
    },
    { preventDefault: true }
  );

  const handleSoundMouseEnter = () => {
    volumeIconRef.current?.startAnimation();
  };

  const handleSoundMouseLeave = () => {
    volumeIconRef.current?.stopAnimation();
  };

  const handleHapticsMouseEnter = () => {
    vibrateIconRef.current?.startAnimation();
  };

  const handleHapticsMouseLeave = () => {
    vibrateIconRef.current?.stopAnimation();
  };

  // Warm the lazily-loaded feedback engine when a visitor opts in, so the
  // first interaction after enabling it still feels instant.
  const handleSoundChange = (enabled: boolean) => {
    setSoundEnabled(enabled);
    if (enabled) {
      void import("@/lib/feedback-engine");
    }
  };

  const handleHapticsChange = (enabled: boolean) => {
    setHapticsEnabled(enabled);
    if (enabled) {
      void import("@/lib/feedback-engine");
    }
  };

  const trigger = (
    <Button
      variant="ghost"
      size="icon"
      className="group/settings extend-touch-target size-9 rounded-[9px] text-muted-foreground hover:bg-[var(--int-btn-1)] hover:text-[var(--int-ink)]"
      aria-label="Settings"
    >
      <SettingsIcon />
    </Button>
  );

  const content = (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 pl-1">
        <div className="flex items-center gap-2">
          <span className="text-sm">Toggle Sound</span>
          {!isMobile && <Kbd>{isMac ? "⌘" : "Ctrl"}+S</Kbd>}
        </div>
        <Toggle
          pressed={soundEnabled}
          onPressedChange={handleSoundChange}
          aria-label="Toggle sound"
          variant="ghost"
          size="icon-sm"
          onMouseEnter={handleSoundMouseEnter}
          onMouseLeave={handleSoundMouseLeave}
        >
          <Volume2Icon ref={volumeIconRef} />
        </Toggle>
      </div>
      <div className="flex items-center justify-between gap-2 pl-1">
        <div className="flex items-center gap-2">
          <span className="text-sm">Toggle Haptics</span>
          {!isMobile && <Kbd>{isMac ? "⌘" : "Ctrl"}+H</Kbd>}
        </div>
        <Toggle
          pressed={hapticsEnabled}
          onPressedChange={handleHapticsChange}
          aria-label="Toggle haptics"
          variant="ghost"
          size="icon-sm"
          onMouseEnter={handleHapticsMouseEnter}
          onMouseLeave={handleHapticsMouseLeave}
        >
          <VibrateIcon ref={vibrateIconRef} />
        </Toggle>
      </div>
    </div>
  );

  return (
    <>
      {isMobile ? (
        <Drawer open={isOpen} onOpenChange={setIsOpen} sounds>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Settings</DrawerTitle>
              <DrawerDescription>Manage site preferences</DrawerDescription>
            </DrawerHeader>
            <div className="px-4">{content}</div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button size="sm">Done</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover open={isOpen} onOpenChange={setIsOpen} sounds>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent className="p-1 w-fit">{content}</PopoverContent>
        </Popover>
      )}
    </>
  );
};
