"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";

export interface StickyHeaderProps {
  title: string;
  icon?: IconName;
  badge?: ReactNode;
  showMenu?: boolean;
}

const MENU_ITEMS: Array<{ label: string; href: string; icon: IconName }> = [
  { label: "Profile Settings", href: "/profile", icon: "user" },
  { label: "App Settings", href: "/settings", icon: "settings" },
  { label: "About", href: "/about", icon: "info" },
];

/** Interactive Liquid Glass top header with title, status pill, and hamburger dropdown menu. */
export function StickyHeader({
  title,
  badge,
  showMenu = true,
}: StickyHeaderProps) {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setRendered(true));
      return () => cancelAnimationFrame(raf);
    }
    if (!rendered) return;
    if (prefersReducedMotion() || !menuRef.current) {
      const raf = requestAnimationFrame(() => setRendered(false));
      return () => cancelAnimationFrame(raf);
    }
    const tween = gsap.to(menuRef.current, {
      opacity: 0,
      scale: 0.9,
      y: -6,
      duration: 0.16,
      ease: "power2.in",
      onComplete: () => setRendered(false),
    });
    return () => {
      tween.kill();
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered || !open || !menuRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        menuRef.current,
        { opacity: 0, scale: 0.88, y: -8, transformOrigin: "top right" },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.22,
          ease: "power3.out",
        },
      );
    });
    return () => ctx.revert();
  }, [rendered, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 liquid-glass border-x-0 border-t-0 rounded-none px-page-margin pt-[max(16px,env(safe-area-inset-top))] pb-3 flex items-center justify-between gap-gutter-sm">
      <h1 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface truncate min-w-0">
        {title}
      </h1>

      <div className="relative flex items-center gap-2 shrink-0">
        {badge && (
          <span className="inline-flex items-center whitespace-nowrap shrink-0 font-label text-label-sm px-2.5 py-1 rounded-full liquid-glass-pill text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {badge}
          </span>
        )}
        {showMenu && (
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-haspopup="menu"
            onClick={() => {
              triggerHaptic();
              setOpen((prev) => !prev);
            }}
            className="w-9 h-9 rounded-full liquid-glass-pill text-light-on-surface dark:text-dark-on-surface flex items-center justify-center transition-transform duration-[140ms] active:scale-95"
          >
            <Icon name={open ? "close" : "menu"} size={18} />
          </button>
        )}

        {rendered && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40"
            />
            <div
              ref={menuRef}
              role="menu"
              aria-label="Navigation menu"
              style={{ transformOrigin: "top right" }}
              className="absolute top-full right-0 mt-2 z-50 w-56 rounded-xl liquid-glass p-1.5 flex flex-col"
            >
              {MENU_ITEMS.map((item, idx) => (
                <div key={item.href}>
                  {idx > 0 && (
                    <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60 mx-2 my-0.5" />
                  )}
                  <Link
                    href={item.href}
                    role="menuitem"
                    onClick={() => {
                      triggerHaptic();
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/75 dark:hover:bg-dark-surface-container-low/60 font-label text-label-lg transition-colors duration-[140ms]"
                  >
                    <Icon
                      name={item.icon}
                      size={18}
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    />
                    <span>{item.label}</span>
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
