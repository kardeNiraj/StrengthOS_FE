"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedTabsProps<T extends string> {
  options: Array<SegmentedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/** Apple-inspired segmented control with GSAP gliding Liquid Glass pill. */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
}: SegmentedTabsProps<T>) {
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const count = Math.max(1, options.length);

  useEffect(() => {
    if (!pillRef.current) return;
    if (prefersReducedMotion()) {
      gsap.set(pillRef.current, { xPercent: activeIndex * 100 });
      return;
    }
    gsap.to(pillRef.current, {
      xPercent: activeIndex * 100,
      duration: 0.28,
      ease: "power3.out",
    });
  }, [activeIndex]);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative grid items-center rounded-full liquid-glass-pill p-1.5 ${className}`.trim()}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        style={{ width: `calc((100% - 12px) / ${count})` }}
        className="pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-full liquid-glass-blue"
      />
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              triggerHaptic();
              onChange(opt.value);
            }}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-2 rounded-full font-label text-label-sm whitespace-nowrap transition-[transform,color] duration-[140ms] ease-[var(--ease-state-change)] active:scale-[0.97] ${
              isActive
                ? "text-light-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
