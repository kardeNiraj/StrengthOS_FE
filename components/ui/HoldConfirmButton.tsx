"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";

export interface HoldConfirmButtonProps {
  label: string;
  holdingLabel?: string;
  holdMs?: number;
  variant?: "primary" | "danger";
  onConfirm: () => void | Promise<void>;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Liquid Glass pill button requiring a short press-and-hold with GSAP fill progress. */
export function HoldConfirmButton({
  label,
  holdingLabel = "Hold to confirm...",
  holdMs = 700,
  variant = "primary",
  onConfirm,
  icon,
  disabled = false,
  className = "",
}: HoldConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const confirmedRef = useRef(false);

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  function startHold() {
    if (disabled || holding) return;
    confirmedRef.current = false;
    setHolding(true);
    triggerHaptic(6);

    if (prefersReducedMotion() || !fillRef.current) {
      tweenRef.current = gsap.delayedCall(holdMs / 1000, () => {
        confirmedRef.current = true;
        setHolding(false);
        triggerHaptic(18);
        void onConfirm();
      }) as unknown as gsap.core.Tween;
      return;
    }

    tweenRef.current?.kill();
    tweenRef.current = gsap.fromTo(
      fillRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: holdMs / 1000,
        ease: "none",
        onComplete: () => {
          confirmedRef.current = true;
          setHolding(false);
          triggerHaptic(18);
          if (fillRef.current) {
            gsap.to(fillRef.current, {
              scaleX: 0,
              duration: 0.18,
              ease: "power2.out",
            });
          }
          void onConfirm();
        },
      },
    );
  }

  function cancelHold() {
    if (!holding || confirmedRef.current) return;
    setHolding(false);
    tweenRef.current?.kill();
    if (fillRef.current) {
      gsap.to(fillRef.current, {
        scaleX: 0,
        duration: 0.16,
        ease: "power2.out",
      });
    }
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={`${label} (press and hold)`}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        startHold();
      }}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          cancelHold();
        }
      }}
      className={`relative overflow-hidden select-none touch-none w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full font-label text-label-lg transition-[transform,opacity] duration-[140ms] ease-[var(--ease-state-change)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
        disabled
          ? "bg-light-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-60 cursor-not-allowed"
          : `${
              variant === "danger"
                ? "bg-light-error text-light-on-error border border-white/25 shadow-[0_8px_20px_-4px_rgba(220,38,38,0.34),inset_0_1px_0_rgba(255,255,255,0.32)]"
                : "liquid-glass-blue text-light-on-primary"
            } ${holding ? "scale-[0.98]" : "active:scale-[0.98]"}`
      } ${className}`.trim()}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="pointer-events-none absolute inset-0 bg-white/25"
      />
      <span className="relative z-10 inline-flex items-center gap-gutter-sm">
        {icon}
        <span>{holding ? holdingLabel : label}</span>
      </span>
    </button>
  );
}
