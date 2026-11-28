"use client";

import { useEffect } from "react";

import { Toaster, toast } from "@/components/ui/sonner";
import { registerToastApi } from "@/lib/toast";

/**
 * The only module that imports sonner for toasts. Keeping it behind a single
 * dynamic import boundary guarantees `toast()` and `<Toaster />` share one
 * sonner store instance.
 */
export const ToastViewport = () => {
  useEffect(() => {
    registerToastApi(toast);
  }, []);

  return <Toaster position="top-center" />;
};
