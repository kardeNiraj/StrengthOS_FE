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

/** Triggers subtle 8ms haptic feedback on supported mobile devices. */
export function triggerHaptic(durationMs = 8): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(durationMs);
  }
}
