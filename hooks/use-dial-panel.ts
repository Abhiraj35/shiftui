"use client";

import { DialStore } from "dialkit";
import { useCallback, useEffect, useState } from "react";

export const useDialPanel = (panelId?: string) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const resolveTargetPanel = useCallback(() => {
    if (!panelId) {
      return null;
    }
    const direct = DialStore.getPanel(panelId);
    if (direct) {
      return direct;
    }

    const allPanels = DialStore.getPanels("panel");
    const normalized = panelId.toLowerCase().replaceAll(/[-_ ]/g, "");
    return (
      allPanels.find(
        (p) =>
          p.id.toLowerCase().replaceAll(/[-_ ]/g, "") === normalized ||
          p.name.toLowerCase().replaceAll(/[-_ ]/g, "") === normalized
      ) ?? null
    );
  }, [panelId]);

  useEffect(() => {
    if (!panelId) {
      return;
    }

    const syncState = () => {
      const panel = resolveTargetPanel();
      if (panel) {
        setIsRegistered(true);
        setIsOpen(DialStore.isPanelOpen(panel.id));
      } else {
        setIsRegistered(false);
        setIsOpen(false);
      }
    };

    syncState();

    const unsubGlobal = DialStore.subscribeGlobal(syncState);
    const unsubOpen = DialStore.subscribePanelOpen((id, open) => {
      const panel = resolveTargetPanel();
      if (panel && panel.id === id) {
        setIsOpen(open);
      }
    });

    return () => {
      unsubGlobal();
      unsubOpen();
    };
  }, [panelId, resolveTargetPanel]);

  const toggle = useCallback(() => {
    const panel = resolveTargetPanel();
    if (!panel) {
      return;
    }
    DialStore.togglePanelOpen(panel.id);
  }, [resolveTargetPanel]);

  const open = useCallback(() => {
    const panel = resolveTargetPanel();
    if (!panel) {
      return;
    }
    DialStore.setPanelOpen(panel.id, true);
  }, [resolveTargetPanel]);

  const close = useCallback(() => {
    const panel = resolveTargetPanel();
    if (!panel) {
      return;
    }
    DialStore.setPanelOpen(panel.id, false);
  }, [resolveTargetPanel]);

  const reset = useCallback(() => {
    const panel = resolveTargetPanel();
    if (!panel) {
      return;
    }
    DialStore.resetValues(panel.id);
  }, [resolveTargetPanel]);

  return {
    close,
    isOpen,
    isRegistered,
    open,
    reset,
    toggle,
  };
};
