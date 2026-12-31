"use client";

import Link from "next/link";
import { triggerHaptic } from "@/lib/theme";

export interface TabItem {
  id: string;
  label: string;
  href: string;
  icon: string;
}

export const DEFAULT_TABS: TabItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home" },
  { id: "workout", label: "Workout", href: "/workout", icon: "fitness_center" },
  { id: "library", label: "Library", href: "/library", icon: "menu_book" },
  { id: "weight", label: "Weight", href: "/weight", icon: "monitor_weight" },
  { id: "progress", label: "Progress", href: "/progress", icon: "trending_up" },
];

export interface FloatingTabBarProps {
  activeTab: string;
  tabs?: TabItem[];
}

/** Floating Liquid Glass 5-tab bottom navigation bar. */
export function FloatingTabBar({ activeTab, tabs = DEFAULT_TABS }: FloatingTabBarProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-30 rounded-full liquid-glass p-1.5"
    >
      <div className="grid grid-cols-5 items-center gap-1">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => triggerHaptic()}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition-all duration-[140ms] ease-[var(--ease-state-change)] ${
                isActive
                  ? "bg-primary-95/90 text-light-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                  : "text-light-on-surface-variant hover:text-light-on-surface active:scale-95"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {tab.icon}
              </span>
              <span className="font-label text-label-sm">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
