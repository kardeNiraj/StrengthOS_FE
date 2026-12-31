import type { ReactNode } from "react";

export interface StickyHeaderProps {
  title: string;
  icon?: string;
  badge?: ReactNode;
}

/** Sticky Liquid Glass top bar with brand emblem and optional pill badge. */
export function StickyHeader({
  title,
  icon = "fitness_center",
  badge,
}: StickyHeaderProps) {
  return (
    <header className="sticky top-0 z-20 liquid-glass border-x-0 border-t-0 rounded-none px-page-margin pt-4 pb-3 flex items-center justify-between gap-gutter-sm">
      <div className="flex items-center gap-gutter-sm">
        <div className="w-8 h-8 rounded-full liquid-glass-blue text-light-on-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
            {icon}
          </span>
        </div>
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
          {title}
        </h1>
      </div>
      {badge && (
        <span className="font-label text-label-sm px-2.5 py-1 rounded-full liquid-glass-pill text-light-on-surface-variant tabular-nums">
          {badge}
        </span>
      )}
    </header>
  );
}
