"use client";

import { useEffect } from "react";
import { applyTheme, getThemeMode } from "@/lib/theme";

/** Applies persisted Light/Dark/System theme and listens for OS changes. */
export function ThemeSync() {
  useEffect(() => {
    const mode = getThemeMode();
    applyTheme(mode);

    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (getThemeMode() === "system") {
        applyTheme("system");
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return null;
}
