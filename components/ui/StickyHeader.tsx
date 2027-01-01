"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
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

/** Interactive Liquid Glass top header with title, status pill, and modal hamburger overlay menu. */
export function StickyHeader({
  title,
  badge,
  showMenu = true,
}: StickyHeaderProps) {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [anchor, setAnchor] = useState({ top: 16, right: 16 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useBodyScrollLock(rendered);

  useEffect(() => {
    if (open) {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setAnchor({
          top: Math.max(8, rect.top),
          right: Math.max(12, window.innerWidth - rect.right),
        });
      }
      const raf = requestAnimationFrame(() => setRendered(true));
      return () => cancelAnimationFrame(raf);
    }

    if (!rendered) return;
    if (
      prefersReducedMotion() ||
      !menuRef.current ||
      !backdropRef.current
    ) {
      const raf = requestAnimationFrame(() => setRendered(false));
      return () => cancelAnimationFrame(raf);
    }

    const tl = gsap.timeline({
      onComplete: () => setRendered(false),
    });
    tl.to(
      menuRef.current,
      { opacity: 0, scale: 0.9, y: -6, duration: 0.16, ease: "power2.in" },
      0,
    ).to(
      backdropRef.current,
      { opacity: 0, duration: 0.16, ease: "power2.in" },
      0,
    );
    return () => {
      tl.kill();
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered || !open || !menuRef.current || !backdropRef.current) return;
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power2.out" },
      );
      gsap.fromTo(
        menuRef.current,
        { opacity: 0, scale: 0.88, y: -8, transformOrigin: "top right" },
        { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [rendered, open]);

  useEffect(() => {
    if (!rendered) return;
    const triggerEl = triggerRef.current;
    const container = overlayRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      triggerEl?.focus();
    };
  }, [rendered]);

  return (
    <>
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
              ref={triggerRef}
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={open}
              aria-haspopup="dialog"
              onClick={() => {
                triggerHaptic();
                setOpen(true);
              }}
              className="w-9 h-9 rounded-full liquid-glass-pill text-light-on-surface dark:text-dark-on-surface flex items-center justify-center transition-transform duration-[140ms] active:scale-95"
            >
              <Icon name="menu" size={18} />
            </button>
          )}
        </div>
      </header>

      {rendered &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={overlayRef}
            className="fixed inset-0 z-50"
          >
            <div
              ref={backdropRef}
              aria-hidden="true"
              onClick={() => {
                triggerHaptic();
                setOpen(false);
              }}
              className="fixed inset-0 bg-light-scrim/40 dark:bg-dark-scrim/60 backdrop-blur-[2px]"
            />

            <div
              className="fixed z-10 flex flex-col items-end"
              style={{ top: anchor.top, right: anchor.right }}
            >
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  triggerHaptic();
                  setOpen(false);
                }}
                className="w-9 h-9 rounded-full liquid-glass-pill text-light-on-surface dark:text-dark-on-surface flex items-center justify-center transition-transform duration-[140ms] active:scale-95"
              >
                <Icon name="close" size={18} />
              </button>

              <div
                ref={menuRef}
                role="menu"
                aria-label="Navigation menu"
                style={{ transformOrigin: "top right" }}
                className="mt-2 w-56 rounded-xl liquid-glass p-1.5 flex flex-col"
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
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
