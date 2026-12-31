"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { triggerHaptic } from "@/lib/theme";
import { Icon } from "./Icon";

const parsedMobileMaxWidth = Number(process.env.NEXT_PUBLIC_MOBILE_MAX_WIDTH);
export const MOBILE_MAX_WIDTH =
  Number.isFinite(parsedMobileMaxWidth) && parsedMobileMaxWidth > 0
    ? parsedMobileMaxWidth
    : 480;

interface ViewportSize {
  width: number;
  height: number;
}

export interface MobileViewportGateProps {
  children: ReactNode;
}

/**
 * Blocks desktop/tablet viewports above MOBILE_MAX_WIDTH and only mounts
 * the application UI once the viewport is within the mobile threshold.
 */
export function MobileViewportGate({ children }: MobileViewportGateProps) {
  const [viewport, setViewport] = useState<ViewportSize | null>(null);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const syncViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  const isDesktopBlocked = viewport !== null && viewport.width > MOBILE_MAX_WIDTH;

  useEffect(() => {
    if (!isDesktopBlocked) {
      hasAnimatedRef.current = false;
      return;
    }
    if (hasAnimatedRef.current || !cardRef.current || prefersReducedMotion()) return;
    hasAnimatedRef.current = true;

    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 16, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
    );
  }, [isDesktopBlocked]);

  const handleCopyLink = async () => {
    triggerHaptic();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (viewport === null) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-dark-surface" />
    );
  }

  if (!isDesktopBlocked) {
    return <>{children}</>;
  }

  const excessPx = viewport.width - MOBILE_MAX_WIDTH;
  const fitPercent = Math.max(
    8,
    Math.min(100, Math.round((MOBILE_MAX_WIDTH / viewport.width) * 100)),
  );

  return (
    <div className="relative min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex items-center justify-center p-gutter-lg overflow-hidden">
      {/* Subtle ambient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-light-primary/10 dark:bg-dark-primary/12 blur-3xl"
      />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-gate-title"
        aria-describedby="mobile-gate-description"
        className="relative w-full max-w-[420px] rounded-xl liquid-glass p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="w-11 h-11 rounded-full liquid-glass-blue text-light-on-primary flex items-center justify-center shadow-sm">
            <Icon name="smartphone" size={22} />
          </div>
          <span className="inline-flex items-center rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container px-3 py-1 font-label text-label-sm whitespace-nowrap shrink-0">
            Mobile Experience Only
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h1
            id="mobile-gate-title"
            className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface"
          >
            Open StrengthOS on Mobile
          </h1>
          <p
            id="mobile-gate-description"
            className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            StrengthOS is built exclusively for handheld screens. Open this link
            on your phone or resize your browser window to{" "}
            <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
              {MOBILE_MAX_WIDTH}px
            </span>{" "}
            or narrower to load the app.
          </p>
        </div>

        {/* Dynamic live viewport readout */}
        <div className="rounded-lg bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/90 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-3">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Live Screen Size
            </span>
            <span className="inline-flex items-center rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container px-2.5 py-0.5 font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0">
              +{excessPx}px over limit
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {viewport.width} &times; {viewport.height} px
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
              Target &le; {MOBILE_MAX_WIDTH}px
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="h-2 w-full rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-[width] duration-150 ease-out"
                style={{ width: `${fitPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Current width</span>
              <span>App unlocks at &le; {MOBILE_MAX_WIDTH}px</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="w-full rounded-full liquid-glass-blue text-light-on-primary px-gutter-lg py-3 font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm active:scale-[0.98] transition-transform cursor-pointer"
        >
          <Icon name={copied ? "check" : "copy"} size={18} />
          <span>{copied ? "Link Copied" : "Copy Link for Mobile"}</span>
        </button>
      </div>
    </div>
  );
}
