"use client";

import { Skeleton, type SkeletonProps } from "boneyard-js/react";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

export interface PulseSkeletonProps extends SkeletonProps {
  /** Smoothly fades and rises content in when loading finishes. */
  handoff?: boolean;
  /** Layout classes for the inner content wrapper during handoff. */
  contentClassName?: string;
}

/**
 * PulseLift wrapper around boneyard-js `<Skeleton>` with 280ms shimmer fade
 * and GSAP content handoff when loading completes.
 */
export function PulseSkeleton({
  loading,
  handoff = true,
  contentClassName = "flex flex-col gap-gutter-sm",
  animate = "shimmer",
  stagger = 50,
  transition = 280,
  color = "#E2E8F0",
  children,
  ...props
}: PulseSkeletonProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const wasLoadingRef = useRef(loading);

  useEffect(() => {
    const justFinished = wasLoadingRef.current && !loading;
    wasLoadingRef.current = loading;

    if (!justFinished || !handoff || prefersReducedMotion() || !contentRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    });

    return () => ctx.revert();
  }, [loading, handoff]);

  return (
    <Skeleton
      loading={loading}
      animate={animate}
      stagger={stagger}
      transition={transition}
      color={color}
      {...props}
    >
      <div ref={contentRef} className={contentClassName}>
        {children}
      </div>
    </Skeleton>
  );
}
