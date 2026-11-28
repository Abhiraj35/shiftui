"use client";

import dynamic from "next/dynamic";

const loadDialKitProvider = async () => {
  const mod = await import("@/components/dialkit-provider");
  return mod.DialKitProvider;
};

const DialKitProvider = dynamic(loadDialKitProvider, { ssr: false });

/**
 * Loads the dialkit design panel only on documentation routes, and only on
 * the client. Keeps the panel and its styles out of every other page.
 */
export const DialKitLoader = () => <DialKitProvider />;
