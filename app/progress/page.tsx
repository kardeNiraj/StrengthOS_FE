"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardBadge,
  Icon,
  PulseShell,
  PulseSkeleton,
  SegmentedTabs,
  TrendChart,
} from "@/components/ui";
import { api, type ProgressOverviewResponse } from "@/lib/api";

export default function ProgressPage() {
  const [exerciseKey, setExerciseKey] = useState("");
  const [data, setData] = useState<ProgressOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .getProgress(exerciseKey || undefined)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [exerciseKey]);

  const selected = data?.selectedExercise ?? null;
  const exercises = data?.availableExercises ?? [];
  const milestones = data?.milestones ?? [];
  const activeKey = selected?.key ?? exerciseKey;

  return (
    <PulseShell title="Progress" activeTab="progress" icon="trending_up">
      {exercises.length > 0 && (
        <SegmentedTabs
          ariaLabel="Exercise selector"
          value={activeKey}
          onChange={setExerciseKey}
          options={exercises.map((item) => ({
            value: item.key,
            label: item.label,
          }))}
        />
      )}

      <PulseSkeleton
        name="progress-overview"
        loading={loading && !data}
        contentClassName="flex flex-col gap-section"
      >
        {selected ? (
          <Card variant="elevated">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {selected.title}
              </h2>
              <CardBadge tone="secondary">
                {selected.deltaWeightKg >= 0 ? "+" : ""}
                {selected.deltaWeightKg.toFixed(1)} kg
              </CardBadge>
            </header>

            <div className="grid grid-cols-3 gap-gutter-sm py-1">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Top Lift
                </p>
                <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {selected.topWeightKg} kg
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Reps
                </p>
                <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {selected.topReps} reps
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Volume
                </p>
                <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {selected.volumeKg.toLocaleString()} kg
                </p>
              </div>
            </div>

            <TrendChart values={selected.series} />
          </Card>
        ) : (
          <Card variant="elevated">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Lift Progression
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Log your first workout to unlock exercise progression charts and PR tracking
            </p>
          </Card>
        )}

        {/* Body-Weight Trend */}
        <Card variant="elevated">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Body-Weight Trend
            </h2>
            <CardBadge
              tone={
                data?.bodyWeight.isMovingTowardHealthy === false
                  ? "error"
                  : "secondary"
              }
            >
              {data?.bodyWeight.deltaKg !== undefined
                ? `${data.bodyWeight.deltaKg > 0 ? "+" : ""}${data.bodyWeight.deltaKg} kg`
                : "0 kg"}
            </CardBadge>
          </header>
          <p className="font-display text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {data?.bodyWeight.latestWeightKg !== null &&
            data?.bodyWeight.latestWeightKg !== undefined
              ? `${data.bodyWeight.latestWeightKg.toFixed(1)} kg`
              : "--"}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {data?.bodyWeight.bmi
              ? `BMI ${data.bodyWeight.bmi.toFixed(1)} · Target ${data.bodyWeight.expectedWeightKg.toFixed(1)} kg`
              : "Log weigh-ins to track your BMI trend"}
          </p>
        </Card>
      </PulseSkeleton>

      {/* Recent Milestones */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Recent Milestones
        </h2>
        {milestones.length === 0 ? (
          <Card variant="elevated">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              PR milestones appear here as you log sessions
            </p>
          </Card>
        ) : (
          milestones.map((m) => (
            <Card key={m.id} variant="elevated">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <div className="w-9 h-9 rounded-full bg-tertiary-95 text-light-tertiary flex items-center justify-center">
                    <Icon name="emoji_events" size={18} />
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {m.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {m.detail}
                    </p>
                  </div>
                </div>
                <CardBadge tone={m.tone}>{m.delta}</CardBadge>
              </div>
            </Card>
          ))
        )}
      </section>
    </PulseShell>
  );
}
