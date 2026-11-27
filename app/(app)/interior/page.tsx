"use client";

import { useState } from "react";

import { HoldToConfirm } from "@/components/interior/hold-to-confirm";
import { PricingToggle } from "@/components/interior/pricing-toggle";
import type { BillingInterval } from "@/components/interior/pricing-toggle";
import { SegmentedControl } from "@/components/interior/segmented-control";

export default function InteriorShowcasePage() {
  const [billing, setBilling] = useState<BillingInterval>("yearly");
  const [view, setView] = useState<"overview" | "usage" | "billing">(
    "overview"
  );
  const [deleteLog, setDeleteLog] = useState<string>(
    "Hold for 1.8s to confirm"
  );

  const price = billing === "yearly" ? 19 : 24;

  return (
    <main className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--int-ink)]">
          Interior Design System Components
        </h1>
        <p className="text-[14px] text-[var(--int-ink-2)]">
          Tactile, physics-driven controls with zero layout shift and full
          reduced-motion support.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        {/* Hold to Confirm */}
        <div className="mat-panel flex flex-col justify-between gap-6 rounded-[14px] p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] font-medium text-[var(--int-ink)]">
              Hold to Confirm
            </h2>
            <p className="text-[13px] text-[var(--int-ink-2)]">
              Press and hold to fill across 20 discrete steps. Releasing early
              drains at 2.5x speed.
            </p>
          </div>

          <div className="mat-stage flex flex-col items-center justify-center gap-3 rounded-[10px] p-8">
            <HoldToConfirm
              onConfirm={() => {
                setDeleteLog("Project deleted");
              }}
              onAbort={() => {
                setDeleteLog("Released early — drained");
              }}
            >
              Delete Project
            </HoldToConfirm>
            <span className="text-[11.5px] tabular-nums text-[var(--int-ink-3)]">
              {deleteLog}
            </span>
          </div>
        </div>

        {/* Pricing Toggle & Segmented Control */}
        <div className="mat-panel flex flex-col justify-between gap-6 rounded-[14px] p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] font-medium text-[var(--int-ink)]">
              Pricing Toggle &amp; Segmented Control
            </h2>
            <p className="text-[13px] text-[var(--int-ink-2)]">
              Recessed <code className="font-mono text-[12px]">mat-well</code>{" "}
              track with a spring-driven{" "}
              <code className="font-mono text-[12px]">mat-cap</code> pill.
            </p>
          </div>

          <div className="mat-stage flex flex-col items-center justify-center gap-5 rounded-[10px] p-6">
            <PricingToggle value={billing} onValueChange={setBilling} />

            <div className="flex items-baseline gap-1 text-[var(--int-ink)]">
              <span className="text-2xl font-semibold tabular-nums">
                ${price}
              </span>
              <span className="text-[12.5px] text-[var(--int-ink-2)]">
                / month{" "}
                {billing === "yearly" ? "billed annually" : "billed monthly"}
              </span>
            </div>

            <SegmentedControl
              aria-label="Workspace section"
              size="sm"
              value={view}
              onValueChange={setView}
              options={[
                { label: "Overview", value: "overview" },
                { label: "Usage", value: "usage" },
                { label: "Billing", value: "billing" },
              ]}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
