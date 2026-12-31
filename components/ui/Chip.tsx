"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { triggerHaptic } from "@/lib/theme";

export type ChipVariant = "action" | "filter" | "highlight";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChipVariant;
  selected?: boolean;
  icon?: ReactNode;
}

/** Pill chip for muscle filters, quick actions, and highlights. */
export function Chip({
  variant = "action",
  selected = false,
  icon,
  className = "",
  onClick,
  children,
  type = "button",
  ...props
}: ChipProps) {
  let appearance =
    "bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 hover:bg-light-surface-container-low";

  if (variant === "filter" && selected) {
    appearance = "bg-light-primary text-light-on-primary border border-transparent";
  } else if (variant === "highlight") {
    appearance =
      "bg-tertiary-95 text-light-tertiary border border-light-tertiary-container hover:bg-tertiary-90";
  }

  return (
    <button
      type={type}
      aria-pressed={variant === "filter" ? selected : undefined}
      className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full font-label text-label-sm transition-colors duration-[140ms] ease-[var(--ease-state-change)] active:scale-95 ${appearance} ${className}`.trim()}
      onClick={(e) => {
        triggerHaptic();
        onClick?.(e);
      }}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
