import type { HTMLAttributes, ReactNode } from "react";

export type GlassVariant = "glass" | "pill" | "blue" | "card" | "sheet";

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  glass: "liquid-glass",
  pill: "liquid-glass-pill",
  blue: "liquid-glass-blue text-light-on-primary",
  card: "ios-card",
  sheet: "liquid-glass-sheet",
};

/** Translucent Liquid Glass or iOS card surface container. */
export function GlassPanel({
  variant = "glass",
  className = "",
  children,
  ...props
}: GlassPanelProps) {
  return (
    <div className={`${VARIANT_CLASSES[variant]} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
