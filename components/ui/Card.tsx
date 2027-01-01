import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "elevated" | "action" | "interactive";
export type BadgeTone = "secondary" | "primary" | "tertiary" | "neutral" | "error";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  glass?: boolean;
  children: ReactNode;
}

const BADGE_TONES: Record<BadgeTone, string> = {
  secondary:
    "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container",
  primary:
    "bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container",
  tertiary:
    "bg-tertiary-95 text-light-tertiary border border-light-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container dark:border-transparent",
  neutral:
    "bg-light-surface-container-low text-light-on-surface-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface-variant",
  error:
    "bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container",
};

/** PulseLift content card supporting elevated, action, and interactive variants. */
export function Card({
  variant = "elevated",
  glass = true,
  className = "",
  children,
  ...props
}: CardProps) {
  const surface = glass
    ? "ios-card"
    : "bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/40 dark:border-dark-outline-variant/50 shadow-sm";
  const gap = variant === "action" ? "gap-gutter-md" : variant === "interactive" ? "gap-gutter-xs" : "gap-gutter-sm";
  const interactive =
    variant === "interactive"
      ? "transition-[transform,background-color,border-color,box-shadow] duration-[140ms] ease-[var(--ease-state-change)] hover:border-light-primary active:scale-[0.99] cursor-pointer"
      : "transition-[background-color,border-color,box-shadow] duration-[140ms] ease-[var(--ease-state-change)]";

  return (
    <article
      className={`w-full rounded-lg p-gutter-md flex flex-col ${surface} ${gap} ${interactive} ${className}`.trim()}
      {...props}
    >
      {children}
    </article>
  );
}

/** Semantic pill badge used in card headers (e.g., PR or weight deltas). */
export function CardBadge({
  tone = "secondary",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap shrink-0 font-label text-label-sm px-2.5 py-1 rounded-full tabular-nums ${BADGE_TONES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}

/** Hairline-separated action footer inside action cards. */
export function CardFooter({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <footer
      className={`flex items-center justify-end gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/30 dark:border-dark-outline-variant/40 ${className}`.trim()}
    >
      {children}
    </footer>
  );
}
