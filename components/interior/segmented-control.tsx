"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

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

export interface SegmentOption<T extends string = string> {
  value: T;
  label: string;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  "aria-label"?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

/**
 * Tactile segmented control with a recessed `mat-well` track and a
 * spring-driven `mat-cap` selection pill.
 */
export const SegmentedControl = <T extends string = string>({
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  "aria-label": ariaLabel = "Segmented control",
  size = "md",
  fullWidth = false,
  className = "",
}: SegmentedControlProps<T>) => {
  const reduced = useReducedMotion();
  const pillTransition = reduced ? INSTANT : CELL;
  const textTransition = reduced ? INSTANT : CROSSFADE;
  const pillId = useId();

  const [uncontrolledValue, setUncontrolledValue] = useState<T>(
    () => defaultValue ?? options[0]?.value
  );
  const activeValue = controlledValue ?? uncontrolledValue;
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback(
    (next: T) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [controlledValue, onValueChange]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const enabledIndices = options
        .map((opt, idx) => (opt.disabled ? -1 : idx))
        .filter((idx) => idx !== -1);
      if (enabledIndices.length === 0) {
        return;
      }

      const currentPos = enabledIndices.indexOf(index);
      let nextIndex: number | null = null;

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        nextIndex =
          enabledIndices[(currentPos + 1) % enabledIndices.length] ?? null;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        nextIndex =
          enabledIndices[
            (currentPos - 1 + enabledIndices.length) % enabledIndices.length
          ] ?? null;
      } else if (e.key === "Home") {
        e.preventDefault();
        const [firstEnabledIndex] = enabledIndices;
        nextIndex = firstEnabledIndex ?? null;
      } else if (e.key === "End") {
        e.preventDefault();
        nextIndex = enabledIndices.at(-1) ?? null;
      }

      if (nextIndex !== null) {
        const target = options[nextIndex];
        if (target) {
          select(target.value);
          itemRefs.current[nextIndex]?.focus();
        }
      }
    },
    [options, select]
  );

  const heightClass =
    size === "sm" ? "h-8 text-[12.5px]" : "h-9 sm:h-10 text-[13.5px]";

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`mat-well relative inline-grid items-center rounded-[11px] p-1 ${
        fullWidth ? "w-full" : "w-fit"
      } ${className}`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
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
            disabled={option.disabled}
            tabIndex={isActive ? 0 : -1}
            onClick={() => {
              if (!option.disabled) {
                select(option.value);
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-[8px] px-3.5 font-medium whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-45 dark:focus-visible:ring-neutral-500 ${heightClass}`}
            style={{
              WebkitTapHighlightColor: "transparent",
              touchAction: "manipulation",
            }}
          >
            {isActive && (
              <motion.span
                layoutId={`segment-pill-${pillId}`}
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
                <span className="inline-flex items-center">{option.badge}</span>
              ) : null}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
};
