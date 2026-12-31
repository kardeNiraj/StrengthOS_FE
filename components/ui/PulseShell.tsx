"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import type { IconName } from "./Icon";
import { StickyHeader } from "./StickyHeader";

export interface PulseShellProps {
  title: string;
  activeTab: "home" | "workout" | "library" | "weight" | "progress";
  icon?: IconName;
  badge?: ReactNode;
  children: ReactNode;
}

/** Mobile-first PulseLift screen shell with GSAP staggered section entrance. */
export function PulseShell({
  title,
  icon = "fitness_center",
  badge,
  children,
}: PulseShellProps) {
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = mainRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen flex flex-col md:my-6 md:min-h-[calc(100vh-48px)] md:rounded-xl md:border md:border-light-outline-variant/60 dark:md:border-dark-outline-variant/60 md:shadow-sm">
        <StickyHeader title={title} icon={icon} badge={badge} />
        <main
          ref={mainRef}
          className="flex-1 px-page-margin pt-gutter-md pb-28 flex flex-col gap-section"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
