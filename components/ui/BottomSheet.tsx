"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { Button } from "./Button";
import { GlassPanel } from "./GlassPanel";
import { Icon } from "./Icon";

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  closeLabel?: string;
  children: ReactNode;
}

/** Native iOS-style frosted bottom sheet animated with GSAP on enter and exit. */
export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  closeLabel = "Close sheet",
  children,
}: BottomSheetProps) {
  const [rendered, setRendered] = useState(open);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useBodyScrollLock(rendered);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setRendered(true));
      return () => cancelAnimationFrame(raf);
    }

    if (!rendered) return;
    if (prefersReducedMotion() || !backdropRef.current || !panelRef.current) {
      const raf = requestAnimationFrame(() => setRendered(false));
      return () => cancelAnimationFrame(raf);
    }

    const tl = gsap.timeline({
      onComplete: () => setRendered(false),
    });
    tl.to(
      panelRef.current,
      { y: 36, opacity: 0.9, duration: 0.2, ease: "power2.in" },
      0,
    ).to(
      backdropRef.current,
      { opacity: 0, duration: 0.2, ease: "power2.in" },
      0,
    );

    return () => {
      tl.kill();
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered || !open) return;
    if (prefersReducedMotion() || !backdropRef.current || !panelRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power2.out" },
      );
      gsap.fromTo(
        panelRef.current,
        { y: 36, opacity: 0.92 },
        { y: 0, opacity: 1, duration: 0.28, ease: "power3.out" },
      );
    });

    return () => ctx.revert();
  }, [rendered, open]);

  if (!rendered) return null;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-40 bg-light-scrim/40 backdrop-blur-xs overscroll-none flex items-end justify-center"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px]"
      >
        <GlassPanel
          variant="sheet"
          className="w-full rounded-t-xl rounded-b-none p-gutter-md max-h-[78vh] flex flex-col gap-gutter-md"
        >
          <div
            className="mx-auto w-9 h-1 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant shrink-0"
            aria-hidden="true"
          />

          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="min-w-0">
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {subtitle}
                </p>
              )}
            </div>
            <Button
              variant="icon"
              aria-label={closeLabel}
              onClick={onClose}
              icon={<Icon name="close" size={20} />}
            />
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain flex flex-col gap-gutter-sm pb-4">
            {children}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
