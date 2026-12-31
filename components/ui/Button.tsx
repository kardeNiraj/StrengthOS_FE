"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { triggerHaptic } from "@/lib/theme";

export type ButtonVariant = "primary" | "secondary" | "glass-blue" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  haptic?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-primary-40 active:scale-95",
  secondary:
    "px-gutter-lg py-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container active:scale-95",
  "glass-blue":
    "px-gutter-lg py-3 rounded-full liquid-glass-blue text-light-on-primary font-label text-label-lg active:scale-95",
  icon: "w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container active:scale-95",
};

const DISABLED_CLASSES =
  "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-60 cursor-not-allowed border-transparent shadow-none active:scale-100";

/** PulseLift pill and icon button component. */
export function Button({
  variant = "primary",
  icon,
  haptic = true,
  disabled,
  className = "",
  onClick,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-gutter-sm transition-[transform,background-color,border-color,color,opacity] duration-[140ms] ease-[var(--ease-state-change)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary";
  const variantClass = disabled ? `${VARIANT_CLASSES[variant]} ${DISABLED_CLASSES}` : VARIANT_CLASSES[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variantClass} ${className}`.trim()}
      onClick={(e) => {
        if (haptic && !disabled) triggerHaptic();
        onClick?.(e);
      }}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
