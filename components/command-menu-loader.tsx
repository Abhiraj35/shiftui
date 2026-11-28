"use client";

import type { Root as PageTreeRoot } from "fumadocs-core/page-tree";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

import { CommandMenuTrigger } from "@/components/command-menu-trigger";
import { trackEvent } from "@/lib/events";

const loadCommandMenu = async () => {
  const mod = await import("@/components/command-menu");
  return mod.CommandMenu;
};

const CommandMenu = dynamic(loadCommandMenu, { ssr: false });

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement);

const shortcutLabel = (event: KeyboardEvent): string => {
  if (event.key === "/") {
    return "/";
  }

  return event.metaKey ? "cmd+k" : "ctrl+k";
};

/**
 * Renders a lightweight trigger immediately and only downloads the command
 * palette (cmdk + dialog + page index) when the visitor shows intent:
 * hover, click, or the ⌘K / Ctrl+K shortcut.
 */
export const CommandMenuLoader = ({
  className,
  navItems,
  tree,
}: {
  className?: string;
  navItems: { href: string; label: string }[];
  tree: PageTreeRoot;
}) => {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);

  const activate = useCallback(() => setActive(true), []);
  const openMenu = useCallback(() => {
    setActive(true);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (active) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut =
        (event.key === "k" && (event.metaKey || event.ctrlKey)) ||
        event.key === "/";

      if (!isShortcut || isTypingTarget(event.target)) {
        return;
      }

      event.preventDefault();
      trackEvent({
        name: "open_command_menu",
        properties: {
          key: shortcutLabel(event),
          method: "keyboard",
        },
      });
      openMenu();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, openMenu]);

  if (!active) {
    return (
      <CommandMenuTrigger
        className={className}
        onClick={openMenu}
        onPointerEnter={activate}
      />
    );
  }

  return (
    <CommandMenu
      className={className}
      navItems={navItems}
      tree={tree}
      open={open}
      onOpenChange={setOpen}
    />
  );
};
