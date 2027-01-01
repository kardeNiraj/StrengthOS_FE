"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";

export interface TabItem {
  id: string;
  label: string;
  href: string;
  icon: IconName;
}

export const DEFAULT_TABS: TabItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home" },
  { id: "workout", label: "Workout", href: "/workout", icon: "fitness_center" },
  { id: "library", label: "Library", href: "/library", icon: "menu_book" },
  { id: "weight", label: "Weight", href: "/weight", icon: "monitor_weight" },
  { id: "progress", label: "Progress", href: "/progress", icon: "trending_up" },
];

export interface FloatingTabBarProps {
  activeTab?: string;
  tabs?: TabItem[];
}

/** Floating Liquid Glass 5-tab bottom navigation bar with GSAP gliding pill. */
export function FloatingTabBar({ activeTab, tabs = DEFAULT_TABS }: FloatingTabBarProps) {
  const pathname = usePathname();
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const isHidden = pathname.startsWith("/onboarding");
  const resolvedIndex = tabs.findIndex((t) =>
    activeTab ? t.id === activeTab : t.href === "/" ? pathname === "/" : pathname.startsWith(t.href),
  );
  const hasActiveTab = resolvedIndex >= 0;
  const activeIndex = hasActiveTab ? resolvedIndex : 0;

  useEffect(() => {
    if (isHidden || !pillRef.current) return;
    if (prefersReducedMotion()) {
      gsap.set(pillRef.current, { xPercent: activeIndex * 100, opacity: hasActiveTab ? 1 : 0 });
      return;
    }
    gsap.to(pillRef.current, {
      xPercent: activeIndex * 100,
      opacity: hasActiveTab ? 1 : 0,
      duration: 0.28,
      ease: "power3.out",
    });
  }, [activeIndex, hasActiveTab, isHidden]);

  if (isHidden) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-30 rounded-full liquid-glass p-1.5"
    >
      <div className="relative grid grid-cols-5 items-center">
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-full liquid-glass-tab-pill"
        />
        {tabs.map((tab, idx) => {
          const isActive = hasActiveTab && idx === activeIndex;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => triggerHaptic()}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition-colors duration-[140ms] ease-[var(--ease-state-change)] ${
                isActive
                  ? "text-light-primary dark:text-dark-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface active:scale-95"
              }`}
            >
              <Icon name={tab.icon} size={20} />
              <span className="font-label text-label-sm">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
