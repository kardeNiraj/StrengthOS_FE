"use client";

import { configureBoneyard } from "boneyard-js/react";
import "@/bones/registry";

configureBoneyard({
  color: "#E2E8F0",
  darkColor: "#1E293B",
  animate: "shimmer",
  shimmerColor: "#F1F5F9",
  darkShimmerColor: "#334155",
  speed: "1.6s",
  shimmerAngle: 110,
  stagger: 50,
  transition: 280,
  select: "container",
});

/** Registers boneyard bones and PulseLift shimmer/handoff defaults once at app root. */
export function BoneyardProvider() {
  return null;
}
