"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

// --- Spring Configs (module scope) ---
const CELL = {
  damping: 34,
  mass: 0.45,
  stiffness: 520,
  type: "spring",
} as const;
const CROSSFADE = {
  damping: 34,
  mass: 0.8,
  stiffness: 260,
  type: "spring",
} as const;
const INSTANT = { duration: 0 } as const;

export type BillingInterval = "monthly" | "yearly";

export interface PricingToggleProps {
  value?: BillingInterval;
  defaultValue?: BillingInterval;
  onValueChange?: (value: BillingInterval) => void;
  monthlyLabel?: string;
  yearlyLabel?: string;
  savingsBadge?: string;
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
}

/**
 * Interior-style billing cycle toggle with recessed `mat-well` track,
 * beveled `mat-cap` sliding pill, and tabular savings badge.
 */
export const PricingToggle = ({
  value: controlledValue,
  defaultValue = "yearly",
  onValueChange,
  monthlyLabel = "Monthly",
  yearlyLabel = "Yearly",
  savingsBadge = "Save 20%",
  size = "md",
  "aria-label": ariaLabel = "Billing cycle",
  className = "",
}: PricingToggleProps) => {
  const reduced = useReducedMotion();
  const pillTransition = reduced ? INSTANT : CELL;
  const textTransition = reduced ? INSTANT : CROSSFADE;
  const pillId = useId();

  const [uncontrolledValue, setUncontrolledValue] =
    useState<BillingInterval>(defaultValue);
  const activeValue = controlledValue ?? uncontrolledValue;
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback(
    (next: BillingInterval) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [controlledValue, onValueChange]
  );

  const options = useMemo<
    { value: BillingInterval; label: string; badge?: string }[]
  >(
    () => [
      { label: monthlyLabel, value: "monthly" },
      { badge: savingsBadge, label: yearlyLabel, value: "yearly" },
    ],
    [monthlyLabel, savingsBadge, yearlyLabel]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown"
      ) {
        e.preventDefault();
        const nextIndex = index === 0 ? 1 : 0;
        select(options[nextIndex]?.value ?? "monthly");
        itemRefs.current[nextIndex]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        select("monthly");
        itemRefs.current[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        select("yearly");
        itemRefs.current[1]?.focus();
      }
    },
    [options, select]
  );

  const heightClass =
    size === "sm"
      ? "h-8 text-[12.5px] px-3"
      : "h-9 sm:h-10 text-[13.5px] px-3.5";

  return (
    <>
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        className={`mat-well relative inline-grid w-fit grid-cols-2 items-center rounded-[11px] p-1 ${className}`}
      >
        {options.map((option, index) => {
          const isActive = option.value === activeValue;
          return (
            <button
              key={option.value}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative inline-flex items-center justify-center gap-1.5 rounded-[8px] font-medium whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-neutral-500 ${heightClass}`}
              style={{
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
              }}
            >
              {isActive && (
                <motion.span
                  layoutId={`pricing-pill-${pillId}`}
                  initial={false}
                  transition={pillTransition}
                  aria-hidden
                  className="mat-cap pointer-events-none absolute inset-0 rounded-[8px]"
                />
              )}
              <motion.span
                initial={false}
                animate={{
                  color: isActive ? "var(--int-ink)" : "var(--int-ink-2)",
                }}
                transition={textTransition}
                className="relative z-10 inline-flex items-center justify-center gap-1.5"
              >
                <span>{option.label}</span>
                {option.badge ? (
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0.72,
                    }}
                    transition={textTransition}
                    className="rounded-full bg-[color-mix(in_oklab,var(--int-moss)_14%,transparent)] px-1.5 py-0.5 text-[11px] font-medium tabular-nums leading-none text-[var(--int-moss)]"
                  >
                    {option.badge}
                  </motion.span>
                ) : null}
              </motion.span>
            </button>
          );
        })}
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {activeValue === "yearly"
          ? `${yearlyLabel} billing selected${savingsBadge ? `, ${savingsBadge}` : ""}`
          : `${monthlyLabel} billing selected`}
      </span>
    </>
  );
};
