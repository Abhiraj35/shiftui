"use client";

import { DialRoot } from "dialkit";

import "dialkit/styles.css";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export const DialKitProvider = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const getTheme = () => {
    if (resolvedTheme === "dark") {
      return "dark";
    }
    if (resolvedTheme === "light") {
      return "light";
    }
    return "system";
  };

  return (
    <DialRoot
      position="bottom-right"
      theme={getTheme()}
      defaultOpen={false}
      productionEnabled={true}
    />
  );
};
