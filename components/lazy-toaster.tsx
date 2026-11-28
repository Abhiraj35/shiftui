"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { registerToaster } from "@/lib/toast";

const loadToastViewport = async () => {
  const mod = await import("@/components/toast-viewport");
  return mod.ToastViewport;
};

const ToastViewport = dynamic(loadToastViewport, { ssr: false });

/**
 * Mounts the toast viewport only after the first toast is requested.
 * Keeps sonner out of the initial bundle and the initial render tree.
 */
export const LazyToaster = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => registerToaster(() => setMounted(true)), []);

  return mounted ? <ToastViewport /> : null;
};
