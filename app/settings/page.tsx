"use client";

import { useState } from "react";
import { Card, PulseShell, SegmentedTabs } from "@/components/ui";
import {
  getHapticsEnabled,
  getOverloadEnabled,
  getRestTimerSeconds,
  getThemeMode,
  setHapticsEnabled,
  setOverloadEnabled,
  setRestTimerSeconds,
  setThemeMode,
  triggerHaptic,
  type ThemeMode,
} from "@/lib/theme";
import { getWeightUnit, setWeightUnit, type WeightUnit } from "@/lib/units";

const REMINDERS_KEY = "strengthos:reminders";

function IOSSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => {
        triggerHaptic();
        onToggle();
      }}
      className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-[140ms] flex items-center shrink-0 ${
        checked
          ? "bg-light-primary justify-end"
          : "bg-light-surface-container-high justify-start"
      }`}
    >
      <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
    </button>
  );
}

export default function AppSettingsPage() {
  const [theme, setTheme] = useState<ThemeMode>(() => getThemeMode());
  const [unit, setUnit] = useState<WeightUnit>(() => getWeightUnit());
  const [overload, setOverload] = useState<boolean>(() => getOverloadEnabled());
  const [haptics, setHaptics] = useState<boolean>(() => getHapticsEnabled());
  const [reminders, setReminders] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(REMINDERS_KEY) === "true";
  });
  const [restSec, setRestSec] = useState<"60" | "90" | "120">(() =>
    String(getRestTimerSeconds()) as "60" | "90" | "120",
  );

  function handleThemeChange(next: ThemeMode) {
    setTheme(next);
    setThemeMode(next);
  }

  function handleUnitChange(next: WeightUnit) {
    setUnit(next);
    setWeightUnit(next);
  }

  function toggleOverload() {
    setOverload((prev) => {
      const next = !prev;
      setOverloadEnabled(next);
      return next;
    });
  }

  function toggleHaptics() {
    setHaptics((prev) => {
      const next = !prev;
      setHapticsEnabled(next);
      return next;
    });
  }

  function toggleReminders() {
    setReminders((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(REMINDERS_KEY, next ? "true" : "false");
      }
      return next;
    });
  }

  function handleRestChange(next: "60" | "90" | "120") {
    setRestSec(next);
    setRestTimerSeconds(Number(next) as 60 | 90 | 120);
  }

  return (
    <PulseShell title="App Settings" activeTab="home" icon="settings">
      {/* Appearance Section */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Appearance
        </h2>
        <Card variant="elevated" className="rounded-xl">
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Theme Mode
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Matches your system appearance or locks to Light/Dark
            </p>
          </div>
          <SegmentedTabs
            ariaLabel="Appearance mode"
            value={theme}
            onChange={handleThemeChange}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
          />
        </Card>
      </section>

      {/* Units & Tracking Section */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Units & Tracking
        </h2>
        <Card variant="elevated" className="rounded-xl gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Weight Unit
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Used for lifts and body weight logs
              </p>
            </div>
            <SegmentedTabs
              ariaLabel="Weight unit"
              value={unit}
              onChange={handleUnitChange}
              className="w-28 shrink-0"
              options={[
                { value: "kg", label: "kg" },
                { value: "lbs", label: "lbs" },
              ]}
            />
          </div>

          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />

          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Overload Indicators
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Highlight when sets exceed last session
              </p>
            </div>
            <IOSSwitch
              checked={overload}
              label="Toggle overload indicators"
              onToggle={toggleOverload}
            />
          </div>

          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />

          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Rest Timer
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Countdown after completing a set
              </p>
            </div>
            <SegmentedTabs
              ariaLabel="Default rest timer"
              value={restSec}
              onChange={handleRestChange}
              className="w-36 shrink-0"
              options={[
                { value: "60", label: "60s" },
                { value: "90", label: "90s" },
                { value: "120", label: "120s" },
              ]}
            />
          </div>
        </Card>
      </section>

      {/* Feedback & Alerts Section */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Feedback & Alerts
        </h2>
        <Card variant="elevated" className="rounded-xl gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Haptic Feedback
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Subtle vibration on taps and hold actions
              </p>
            </div>
            <IOSSwitch
              checked={haptics}
              label="Toggle haptic feedback"
              onToggle={toggleHaptics}
            />
          </div>

          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />

          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Workout Reminders
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Gentle nudge on scheduled training days
              </p>
            </div>
            <IOSSwitch
              checked={reminders}
              label="Toggle workout reminders"
              onToggle={toggleReminders}
            />
          </div>
        </Card>
      </section>
    </PulseShell>
  );
}
