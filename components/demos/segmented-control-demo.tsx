"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/interior/segmented-control";

export const SegmentedControlDemo = () => {
  const [tab, setTab] = useState<"overview" | "usage" | "billing">("overview");

  return (
    <SegmentedControl
      aria-label="Workspace section"
      value={tab}
      onValueChange={setTab}
      options={[
        { label: "Overview", value: "overview" },
        { label: "Usage", value: "usage" },
        { label: "Billing", value: "billing" },
      ]}
    />
  );
};
