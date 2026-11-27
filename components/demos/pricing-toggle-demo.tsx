"use client";

import { useState } from "react";

import { PricingToggle } from "@/components/interior/pricing-toggle";
import type { BillingInterval } from "@/components/interior/pricing-toggle";

export const PricingToggleDemo = () => {
  const [billing, setBilling] = useState<BillingInterval>("yearly");
  const price = billing === "yearly" ? 19 : 24;

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <PricingToggle value={billing} onValueChange={setBilling} />
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tabular-nums">${price}</span>
        <span className="text-xs text-muted-foreground">
          / month {billing === "yearly" ? "billed annually" : "billed monthly"}
        </span>
      </div>
    </div>
  );
};
