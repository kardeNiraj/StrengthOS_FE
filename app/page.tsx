"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Card,
  CardBadge,
  HoldConfirmButton,
  Icon,
  PulseShell,
  PulseSkeleton,
  TrendChart,
} from "@/components/ui";
import { API_BASE, api, type BodyWeightResponse, type WorkoutsResponse } from "@/lib/api";
import { formatWeight, getWeightUnit } from "@/lib/units";
import { clearStoredUserId, getStoredUserId } from "@/lib/user";

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export default function DashboardPage() {
  const router = useRouter();
  const [workoutsData, setWorkoutsData] = useState<WorkoutsResponse | null>(null);
  const [weightData, setWeightData] = useState<BodyWeightResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = getStoredUserId();
    if (!userId) {
      router.replace("/onboarding");
      return;
    }

    api
      .getUser(userId)
      .then(() => Promise.all([api.getWorkouts(), api.getBodyWeight()]))
      .then(([w, bw]) => {
        setWorkoutsData(w);
        setWeightData(bw);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("404")) {
          clearStoredUserId();
          router.replace("/onboarding");
          return;
        }
        setError(`Could not reach backend at ${API_BASE}.`);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const unit = getWeightUnit();
  const displayName = weightData?.profile.displayName;
  const latestWeight = weightData?.summary.latestWeightKg;
  const weightDelta = weightData?.summary.deltaKg ?? 0;
  const towardHealthy = weightData?.summary.isMovingTowardHealthy ?? true;
  const expectedWeight = weightData?.summary.expectedWeightKg;
  const weeklyTarget = weightData?.profile.weeklyTarget ?? 4;
  const weeklyCount = workoutsData?.summary.workoutsThisWeek ?? 0;
  const totalVolume = workoutsData?.summary.totalVolumeKg ?? 0;
  const recentWorkouts = workoutsData?.workouts ?? [];
  const weightChartSeries = [...(weightData?.entries ?? [])]
    .reverse()
    .map((e) => e.weightKg);

  const latestDateBadge = workoutsData?.summary.lastWorkout?.date ?? "This week";

  return (
    <PulseShell title="Dashboard" activeTab="home" badge={latestDateBadge}>
      {error && (
        <div className="rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-2 text-body-sm">
          {error}
        </div>
      )}

      {/* Hero Next Workout Card */}
      <Card variant="elevated">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {displayName ? `Ready, ${displayName}` : "Next Session"}
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {workoutsData?.summary.lastWorkout?.title ?? "First Workout"}
            </h2>
          </div>
          <CardBadge tone="primary">{weightData?.profile.goal ?? "Strength"}</CardBadge>
        </header>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {recentWorkouts.length > 0
            ? "Pick up your progression or customize exercises in session"
            : "Log your first set to begin tracking progressive overload"}
        </p>
        <div className="mt-1">
          <HoldConfirmButton
            label="Start Workout"
            holdingLabel="Hold to start..."
            icon={<Icon name="play_arrow" size={20} />}
            onConfirm={() => router.push("/workout")}
          />
        </div>
      </Card>

      {/* Summary 2-Column Grid + Recent Activity with Boneyard Skeleton */}
      <PulseSkeleton
        name="dashboard-summary"
        loading={loading}
        contentClassName="flex flex-col gap-section"
      >
        <div className="grid grid-cols-2 gap-gutter-sm">
          <Link href="/weight" className="block">
            <Card variant="interactive" className="h-full">
              <header className="flex items-center justify-between gap-1.5 min-w-0">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Weight
                </h3>
                <CardBadge tone={towardHealthy ? "secondary" : "error"}>
                  {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                </CardBadge>
              </header>
              <p className="font-display text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {latestWeight !== null && latestWeight !== undefined
                  ? formatWeight(latestWeight, unit)
                  : "--"}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {expectedWeight ? `Target ${formatWeight(expectedWeight, unit)}` : "Log weigh-in"}
              </p>
            </Card>
          </Link>

          <Link href="/progress" className="block">
            <Card variant="interactive" className="h-full">
              <header className="flex items-center justify-between gap-1.5 min-w-0">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Weekly
                </h3>
                <CardBadge tone="secondary">
                  {weeklyCount}/{weeklyTarget} days
                </CardBadge>
              </header>
              <p className="font-display text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {weeklyCount} sessions
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {totalVolume.toLocaleString()} kg volume
              </p>
            </Card>
          </Link>
        </div>

        {/* Weekly Consistency + Trend */}
        <Card variant="elevated">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Weekly Consistency
            </h3>
            <CardBadge tone="neutral">
              {weeklyCount} of {weeklyTarget}
            </CardBadge>
          </header>
          <div className="grid grid-cols-7 gap-1.5 py-1">
            {WEEK_DAYS.map((label, idx) => {
              const done = idx < weeklyCount;
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm ${
                      done
                        ? "bg-light-primary text-light-on-primary shadow-sm"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {done ? <Icon name="check" size={16} /> : label}
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          {weightChartSeries.length >= 2 ? (
            <TrendChart values={weightChartSeries} height={86} />
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Log 2 or more weigh-ins to plot your progression trend
            </p>
          )}
        </Card>

        {/* Recent Activity */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recent Activity
            </h3>
            <Link
              href="/progress"
              className="font-label text-label-sm text-light-primary dark:text-dark-primary"
            >
              View all
            </Link>
          </div>

          {recentWorkouts.length === 0 ? (
            <Card variant="elevated">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No workouts logged yet. Hold Start Workout above to begin.
              </p>
            </Card>
          ) : (
            recentWorkouts.map((wk) => (
              <Link key={wk.id} href="/workout">
                <Card variant="interactive">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h4 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {wk.title}
                    </h4>
                    <Icon name="chevron_right" size={20} className="text-light-primary dark:text-dark-primary" />
                  </header>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {wk.exercises.length} exercises · {wk.durationMinutes} min ·{" "}
                    {wk.totalVolumeKg.toLocaleString()} kg volume
                  </p>
                </Card>
              </Link>
            ))
          )}
        </section>
      </PulseSkeleton>
    </PulseShell>
  );
}
