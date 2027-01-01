import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { StatusBar, Style } from "@capacitor/status-bar";

/**
 * PulseLift Design Tokens — extracted from Stitch project 1952563523482543523.
 * Authoritative source: .stitch/tokens.json & .stitch/DESIGN.md
 */

export const pulseLiftColors = {
  primary40: "#0046D6",
  primary50: "#2563EB",
  primary90: "#DBEAFE",
  primary95: "#EEF4FF",
  secondary50: "#4D7C0F",
  secondary80: "#84CC16",
  secondary90: "#D9F99D",
  secondary95: "#ECFCCB",
  tertiary50: "#C2410C",
  tertiary60: "#EA580C",
  tertiary90: "#FED7AA",
  tertiary95: "#FFF1E6",
  light: {
    primary: "#004CE1",
    onPrimary: "#FFFFFF",
    primaryContainer: "#DBEAFE",
    onPrimaryContainer: "#002B80",
    secondary: "#3F6600",
    onSecondary: "#FFFFFF",
    secondaryContainer: "#E7F9C9",
    onSecondaryContainer: "#325200",
    tertiary: "#C2410C",
    onTertiary: "#FFFFFF",
    tertiaryContainer: "#FFEDD5",
    onTertiaryContainer: "#7C2D12",
    error: "#DC2626",
    onError: "#FFFFFF",
    errorContainer: "#FEE2E2",
    onErrorContainer: "#7F1D1D",
    background: "#F5F7FA",
    onBackground: "#0F172A",
    surface: "#F5F7FA",
    surfaceContainerLowest: "#FFFFFF",
    surfaceContainerLow: "#F1F5F9",
    surfaceContainer: "#E2E8F0",
    onSurface: "#0F172A",
    onSurfaceVariant: "#526075",
    outline: "#64748B",
    outlineVariant: "#E2E8F0",
  },
} as const;

export const pulseLiftMotion = {
  stateChange: {
    durationMs: 140,
    easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  },
  surfaceEnter: {
    durationMs: 280,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  surfaceExit: {
    durationMs: 200,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
} as const;

const HAPTICS_KEY = "strengthos:haptics";
const REST_TIMER_KEY = "strengthos:restSeconds";
const OVERLOAD_KEY = "strengthos:overload";
const THEME_KEY = "strengthos:theme";

export type ThemeMode = "light" | "dark" | "system";

export function getThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(THEME_KEY);
  return stored === "dark" || stored === "system" ? stored : "light";
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  root.classList.toggle("dark", isDark);

  if (Capacitor.isNativePlatform()) {
    void StatusBar.setStyle({
      style: isDark ? Style.Dark : Style.Light,
    }).catch(() => undefined);
  }
}

export function setThemeMode(mode: ThemeMode): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(THEME_KEY, mode);
  }
  applyTheme(mode);
}

export function getOverloadEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(OVERLOAD_KEY) !== "false";
}

export function setOverloadEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(OVERLOAD_KEY, enabled ? "true" : "false");
}

export function getHapticsEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(HAPTICS_KEY) !== "false";
}

export function setHapticsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HAPTICS_KEY, enabled ? "true" : "false");
}

export function getRestTimerSeconds(): number {
  if (typeof window === "undefined") return 90;
  const raw = Number(window.localStorage.getItem(REST_TIMER_KEY));
  return raw === 60 || raw === 90 || raw === 120 ? raw : 90;
}

export function setRestTimerSeconds(seconds: 60 | 90 | 120): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REST_TIMER_KEY, String(seconds));
}

/** Triggers subtle haptic feedback on native iOS/Android or supported mobile browsers. */
export function triggerHaptic(durationMs = 8): void {
  if (!getHapticsEnabled()) return;
  if (Capacitor.isNativePlatform()) {
    const style =
      durationMs >= 16
        ? ImpactStyle.Medium
        : durationMs >= 10
          ? ImpactStyle.Light
          : ImpactStyle.Light;
    void Haptics.impact({ style }).catch(() => undefined);
    return;
  }
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(durationMs);
  }
}
