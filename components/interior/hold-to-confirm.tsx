"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";

// --- Spring Configs (module scope) ---
const PRESS = {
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

export type HoldPhase = "idle" | "holding" | "releasing" | "committed";

export interface UseHoldToConfirmOptions {
  onConfirm?: () => void | Promise<void>;
  onAbort?: () => void;
  duration?: number;
  steps?: number;
  releaseRate?: number;
  moveTolerance?: number;
  haptic?: boolean;
  disabled?: boolean;
  resetAfter?: number;
}

const triggerHaptic = (pattern: number | number[]) => {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore environments where vibrate throws
    }
  }
};

/**
 * Physics-driven hold-to-confirm state machine.
 * Fills across discrete steps over `duration` ms, drains at `releaseRate`x
 * when released early, and resumes interruptibly from the current coordinate.
 */
export const useHoldToConfirm = ({
  onConfirm,
  onAbort,
  duration = 1800,
  steps = 20,
  releaseRate = 2.5,
  moveTolerance = 10,
  haptic = true,
  disabled = false,
  resetAfter = 1800,
}: UseHoldToConfirmOptions) => {
  const [phase, setPhase] = useState<HoldPhase>("idle");
  const [step, setStep] = useState(0);

  const mountedRef = useRef(true);
  const phaseRef = useRef<HoldPhase>("idle");
  const progressRef = useRef(0);
  const lastStepRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onConfirmRef = useRef(onConfirm);
  const onAbortRef = useRef(onAbort);
  onConfirmRef.current = onConfirm;
  onAbortRef.current = onAbort;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = null;
  }, []);

  const setPhaseSync = useCallback((next: HoldPhase) => {
    phaseRef.current = next;
    if (mountedRef.current) {
      setPhase(next);
    }
  }, []);

  const reset = useCallback(() => {
    stopRaf();
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    pointerIdRef.current = null;
    originRef.current = null;
    progressRef.current = 0;
    lastStepRef.current = 0;
    if (mountedRef.current) {
      setStep(0);
      setPhaseSync("idle");
    }
  }, [setPhaseSync, stopRaf]);

  const tick = useCallback(
    (now: number) => {
      if (!mountedRef.current) {
        return;
      }
      const prev = lastFrameRef.current ?? now;
      const dt = Math.min(64, Math.max(0, now - prev));
      lastFrameRef.current = now;

      const currentPhase = phaseRef.current;

      if (currentPhase === "holding") {
        const nextProgress = Math.min(1, progressRef.current + dt / duration);
        progressRef.current = nextProgress;
        const nextStep = Math.min(steps, Math.floor(nextProgress * steps));

        if (nextStep !== lastStepRef.current) {
          lastStepRef.current = nextStep;
          setStep(nextStep);
          if (haptic && nextStep < steps) {
            triggerHaptic(6);
          }
        }

        if (nextProgress >= 1) {
          stopRaf();
          pointerIdRef.current = null;
          originRef.current = null;
          setStep(steps);
          setPhaseSync("committed");
          if (haptic) {
            triggerHaptic([12, 24, 18]);
          }
          void onConfirmRef.current?.();
          if (resetAfter > 0) {
            resetTimerRef.current = setTimeout(() => {
              if (mountedRef.current) {
                reset();
              }
            }, resetAfter);
          }
          return;
        }

        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (currentPhase === "releasing") {
        const nextProgress = Math.max(
          0,
          progressRef.current - (dt / duration) * releaseRate
        );
        progressRef.current = nextProgress;
        const nextStep = Math.max(0, Math.floor(nextProgress * steps));

        if (nextStep !== lastStepRef.current) {
          lastStepRef.current = nextStep;
          setStep(nextStep);
        }

        if (nextProgress <= 0) {
          stopRaf();
          progressRef.current = 0;
          lastStepRef.current = 0;
          setStep(0);
          setPhaseSync("idle");
          return;
        }

        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [
      duration,
      haptic,
      releaseRate,
      reset,
      resetAfter,
      setPhaseSync,
      steps,
      stopRaf,
    ]
  );

  const startHold = useCallback(() => {
    if (
      disabled ||
      phaseRef.current === "committed" ||
      phaseRef.current === "holding"
    ) {
      return;
    }
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setPhaseSync("holding");
    lastFrameRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [disabled, setPhaseSync, tick]);

  const cancelHold = useCallback(
    (notifyAbort = true) => {
      if (phaseRef.current !== "holding") {
        return;
      }
      pointerIdRef.current = null;
      originRef.current = null;
      if (notifyAbort && progressRef.current > 0) {
        onAbortRef.current?.();
      }
      if (progressRef.current <= 0) {
        stopRaf();
        setPhaseSync("idle");
        return;
      }
      setPhaseSync("releasing");
      lastFrameRef.current = null;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [setPhaseSync, stopRaf, tick]
  );

  useEffect(() => {
    if (phase !== "holding") {
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerIdRef.current || !originRef.current) {
        return;
      }
      const dist = Math.hypot(
        e.clientX - originRef.current.x,
        e.clientY - originRef.current.y
      );
      if (dist > moveTolerance) {
        cancelHold(true);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerIdRef.current) {
        return;
      }
      cancelHold(true);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [cancelHold, moveTolerance, phase]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRaf();
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, [stopRaf]);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (disabled || e.button !== 0 || phaseRef.current === "committed") {
        return;
      }
      pointerIdRef.current = e.pointerId;
      originRef.current = { x: e.clientX, y: e.clientY };
      startHold();
    },
    [disabled, startHold]
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (disabled || e.repeat) {
        return;
      }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        startHold();
      } else if (e.key === "Escape") {
        cancelHold(true);
      }
    },
    [cancelHold, disabled, startHold]
  );

  const onKeyUp = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        cancelHold(true);
      }
    },
    [cancelHold]
  );

  const onBlur = useCallback(() => {
    cancelHold(true);
  }, [cancelHold]);

  return {
    bind: {
      onBlur,
      onKeyDown,
      onKeyUp,
      onPointerDown,
    },
    phase,
    progress: step / steps,
    reset,
    step,
    steps,
  };
};

export interface HoldToConfirmProps {
  children?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  icon?: ReactNode;
  confirmedIcon?: ReactNode;
  onConfirm: () => void | Promise<void>;
  onAbort?: () => void;
  duration?: number;
  steps?: number;
  releaseRate?: number;
  moveTolerance?: number;
  depth?: number;
  haptic?: boolean;
  resetAfter?: number;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
}

const TrashIcon = ({ className = "size-3.5" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 16 16" fill="none" className={className}>
    <path
      d="M2.75 4.25h10.5M6 4.25V2.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75v1.5m1.5 0-.55 7.7a1.5 1.5 0 0 1-1.5 1.3H6.05a1.5 1.5 0 0 1-1.5-1.3L4 4.25"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckIcon = ({ className = "size-3.5" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 16 16" fill="none" className={className}>
    <path
      d="M3 8.5 6.5 12 13 4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Tactile hold-to-confirm destructive button with physical press depth,
 * discrete step fill, 2.5x release drain, and zero layout shift.
 */
// eslint-disable-next-line complexity
export const HoldToConfirm = ({
  children = "Delete",
  holdingLabel = "Hold to delete",
  confirmedLabel = "Deleted",
  icon,
  confirmedIcon,
  onConfirm,
  onAbort,
  duration = 1800,
  steps = 20,
  releaseRate = 2.5,
  moveTolerance = 10,
  depth = 2,
  haptic = true,
  resetAfter = 1800,
  disabled = false,
  "aria-label": ariaLabel,
  className = "",
}: HoldToConfirmProps) => {
  const reduced = useReducedMotion();
  const pressTransition = reduced ? INSTANT : PRESS;
  const fadeTransition = reduced ? INSTANT : CROSSFADE;

  const { step, phase, bind } = useHoldToConfirm({
    disabled,
    duration,
    haptic,
    moveTolerance,
    onAbort,
    onConfirm,
    releaseRate,
    resetAfter,
    steps,
  });

  const isPressed = phase === "holding";
  const isCommitted = phase === "committed";
  let activeFace: "idle" | "holding" | "committed" = "idle";
  if (isCommitted) {
    activeFace = "committed";
  } else if (isPressed) {
    activeFace = "holding";
  }
  const fillPercent = isCommitted ? 100 : (step / steps) * 100;

  const faces = [
    {
      icon: icon ?? <TrashIcon />,
      key: "idle",
      text: children,
      tone: "text-[var(--int-flag)]",
    },
    {
      icon: icon ?? <TrashIcon />,
      key: "holding",
      text: holdingLabel,
      tone: "text-[var(--int-ink)]",
    },
    {
      icon: confirmedIcon ?? <CheckIcon />,
      key: "committed",
      text: confirmedLabel,
      tone: "text-white",
    },
  ] as const;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel ?? `${children} (hold to confirm)`}
        {...bind}
        className={`group relative inline-flex select-none rounded-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-neutral-500 ${className}`}
        style={{
          WebkitTapHighlightColor: "transparent",
          paddingBottom: depth,
          touchAction: "manipulation",
        }}
      >
        <motion.span
          initial={false}
          animate={{ y: isPressed ? depth : 0 }}
          transition={pressTransition}
          className="mat-cap relative inline-flex h-9 items-center justify-center overflow-hidden rounded-[9px] px-3.5 text-[13.5px] font-medium sm:h-10 sm:px-4 sm:text-[14.5px]"
        >
          {/* Specular top highlight — fades on press */}
          <motion.span
            aria-hidden
            initial={false}
            animate={{ opacity: isPressed ? 0 : 1 }}
            transition={pressTransition}
            className="pointer-events-none absolute inset-0 rounded-[9px] shadow-[inset_0_1px_0_var(--int-hi),inset_0_-1px_0_var(--int-lo)]"
          />

          {/* Base label faces (grid-stacked to prevent layout shift) */}
          <span aria-hidden className="relative grid place-items-center">
            {faces.map((face) => (
              <motion.span
                key={face.key}
                initial={false}
                animate={
                  face.key === activeFace
                    ? { filter: "blur(0px)", opacity: 1, y: 0 }
                    : { filter: "blur(3px)", opacity: 0, y: 3 }
                }
                transition={fadeTransition}
                className={`col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap ${face.tone}`}
              >
                {face.icon}
                {face.text}
              </motion.span>
            ))}
          </span>

          {/* Destructive fill overlay with inverse white text */}
          <motion.span
            aria-hidden
            initial={false}
            animate={{
              clipPath: `inset(0 ${100 - fillPercent}% 0 0)`,
            }}
            transition={fadeTransition}
            className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[9px] bg-[var(--int-flag)] bg-[linear-gradient(180deg,rgba(255,255,255,0.22),transparent)] px-3.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] sm:px-4"
          >
            <span className="relative grid place-items-center">
              {faces.map((face) => (
                <motion.span
                  key={face.key}
                  initial={false}
                  animate={
                    face.key === activeFace
                      ? { filter: "blur(0px)", opacity: 1, y: 0 }
                      : { filter: "blur(3px)", opacity: 0, y: 3 }
                  }
                  transition={fadeTransition}
                  className="col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap text-white"
                >
                  {face.icon}
                  {face.text}
                </motion.span>
              ))}
            </span>
          </motion.span>
        </motion.span>
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {phase === "holding" ? holdingLabel : ""}
        {phase === "committed" ? confirmedLabel : ""}
      </span>
    </>
  );
};
