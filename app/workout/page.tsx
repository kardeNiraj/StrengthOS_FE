"use client";

import { useEffect, useState } from "react";
import {
  BottomSheet,
  Button,
  Card,
  CardBadge,
  CardFooter,
  GlassPanel,
  HoldConfirmButton,
  Icon,
  InputField,
  PulseShell,
} from "@/components/ui";
import {
  API_BASE,
  api,
  type ExerciseSummaryDto,
  type WorkoutExerciseLog,
} from "@/lib/api";
import { getOverloadEnabled, getRestTimerSeconds, triggerHaptic } from "@/lib/theme";

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function WorkoutSessionPage() {
  const [title, setTitle] = useState("Workout Session");
  const [exercises, setExercises] = useState<WorkoutExerciseLog[]>([]);
  const [prevMaxBySlug, setPrevMaxBySlug] = useState<Record<string, number>>({});
  const overloadEnabled = getOverloadEnabled();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [libraryResults, setLibraryResults] = useState<ExerciseSummaryDto[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Live session elapsed timer
  useEffect(() => {
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Rest countdown timer
  useEffect(() => {
    if (restSeconds === null) return;
    if (restSeconds <= 0) {
      triggerHaptic(20);
      const clearId = setTimeout(() => setRestSeconds(null), 0);
      return () => clearTimeout(clearId);
    }
    const id = setTimeout(() => {
      setRestSeconds((s) => (s !== null ? s - 1 : null));
    }, 1000);
    return () => clearTimeout(id);
  }, [restSeconds]);

  // Load previous top weights and last workout template from saved workouts
  useEffect(() => {
    api
      .getWorkouts()
      .then((res) => {
        const next: Record<string, number> = {};
        for (const wk of res.workouts) {
          for (const ex of wk.exercises) {
            const top = Math.max(
              0,
              ...ex.sets.filter((s) => s.completed).map((s) => s.weightKg),
            );
            if (top > (next[ex.exerciseSlug] ?? 0)) {
              next[ex.exerciseSlug] = top;
            }
          }
        }
        setPrevMaxBySlug(next);
        if (res.summary.lastWorkout) {
          setTitle(res.summary.lastWorkout.title);
          setExercises(
            res.summary.lastWorkout.exercises.map((ex) => ({
              ...ex,
              sets: ex.sets.map((s) => ({ ...s, completed: false })),
            })),
          );
        }
      })
      .catch(() => {
        // Offline fallback
      });
  }, []);

  useEffect(() => {
    if (!pickerOpen) return;
    const timer = setTimeout(() => {
      api
        .getExercises({ search, limit: 20 })
        .then((res) => setLibraryResults(res.items))
        .catch(() => setLibraryResults([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [pickerOpen, search]);

  const totalVolume = exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets.reduce(
        (sSum, s) => (s.completed ? sSum + s.weightKg * s.reps : sSum),
        0,
      ),
    0,
  );

  function updateSet(
    exIdx: number,
    setIdx: number,
    patch: Partial<WorkoutExerciseLog["sets"][number]>,
  ) {
    if (patch.completed === true) {
      setRestSeconds(getRestTimerSeconds());
    }
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)),
            }
          : ex,
      ),
    );
  }

  function addSet(exIdx: number) {
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `set-${Date.now()}-${Math.random()}`,
              weightKg: last?.weightKg ?? 20,
              reps: last?.reps ?? 10,
              completed: false,
            },
          ],
        };
      }),
    );
  }

  function addExercise(ex: ExerciseSummaryDto) {
    setExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseSlug: ex.slug,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: [
          {
            id: `set-${Date.now()}`,
            weightKg: 20,
            reps: 10,
            completed: false,
          },
        ],
      },
    ]);
    setPickerOpen(false);
    setSearch("");
  }

  async function handleSaveWorkout() {
    setSaving(true);
    setSavedBanner(null);
    try {
      const saved = await api.createWorkout({
        title,
        durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
        exercises,
      });
      setSavedBanner(
        `Saved "${saved.title}" · ${saved.totalVolumeKg.toLocaleString()} kg volume`,
      );
    } catch {
      setSavedBanner(`Could not reach backend at ${API_BASE}.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <PulseShell
      title="Workout Session"
      activeTab="workout"
      badge={`${formatClock(elapsedSeconds)} · ${Math.round(totalVolume).toLocaleString()} kg`}
    >
      {savedBanner && (
        <div className="rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-gutter-md py-2.5 font-label text-label-sm">
          {savedBanner}
        </div>
      )}

      {/* Session Header Card */}
      <Card variant="elevated">
        <div className="flex items-center justify-between gap-gutter-sm">
          <input
            aria-label="Workout title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface bg-transparent border-b border-transparent focus:border-light-primary focus:outline-none w-full"
          />
          <CardBadge tone="primary">{exercises.length} ex</CardBadge>
        </div>
        <HoldConfirmButton
          label={saving ? "Saving..." : "Save Workout"}
          holdingLabel="Hold to save..."
          disabled={saving}
          onConfirm={handleSaveWorkout}
          icon={<Icon name="check_circle" size={20} />}
        />
      </Card>

      {/* Live Rest Countdown Bar */}
      {restSeconds !== null && (
        <GlassPanel
          variant="pill"
          className="rounded-full px-gutter-md py-2 flex items-center justify-between gap-gutter-sm"
        >
          <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
            Rest {formatClock(restSeconds)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRestSeconds((s) => (s ?? 0) + 15)}
              className="px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container active:scale-95 transition-[transform,background-color] duration-[140ms]"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => setRestSeconds(null)}
              className="px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface active:scale-95 transition-[transform,color] duration-[140ms]"
            >
              Skip
            </button>
          </div>
        </GlassPanel>
      )}

      {/* Exercise Cards */}
      <div className="flex flex-col gap-gutter-md">
        {exercises.map((ex, exIdx) => {
          const completedCount = ex.sets.filter((s) => s.completed).length;
          const prevTop = prevMaxBySlug[ex.exerciseSlug];
          const currentMax = Math.max(0, ...ex.sets.map((s) => s.weightKg || 0));
          const prDelta =
            overloadEnabled && prevTop !== undefined && currentMax > prevTop
              ? Math.round((currentMax - prevTop) * 10) / 10
              : 0;

          return (
            <Card key={`${ex.exerciseId}-${exIdx}`} variant="action">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {ex.name}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {ex.muscleGroup} · {completedCount}/{ex.sets.length} sets
                    {prevTop ? ` · Last ${prevTop} kg` : ""}
                  </p>
                </div>
                <CardBadge tone={prDelta > 0 ? "secondary" : "neutral"}>
                  {prDelta > 0 ? `New PR +${prDelta} kg` : "Active"}
                </CardBadge>
              </header>

              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[32px_1fr_1fr_40px] gap-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
                  <span>Set</span>
                  <span>kg</span>
                  <span>Reps</span>
                  <span className="text-center">Done</span>
                </div>
                {ex.sets.map((set, setIdx) => (
                  <div
                    key={set.id}
                    className={`grid grid-cols-[32px_1fr_1fr_40px] gap-2 items-center rounded-md px-1 py-1 ${
                      set.completed ? "bg-light-secondary-container/40" : ""
                    }`}
                  >
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center tabular-nums">
                      {setIdx + 1}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`Set ${setIdx + 1} weight kg`}
                      value={set.weightKg}
                      onChange={(e) =>
                        updateSet(exIdx, setIdx, {
                          weightKg: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 font-mono text-[16px] leading-[22px] tabular-nums text-light-on-surface dark:text-dark-on-surface transition-[border-color,box-shadow] duration-[140ms] focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    />
                    <input
                      type="number"
                      aria-label={`Set ${setIdx + 1} reps`}
                      value={set.reps}
                      onChange={(e) =>
                        updateSet(exIdx, setIdx, {
                          reps: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 font-mono text-[16px] leading-[22px] tabular-nums text-light-on-surface dark:text-dark-on-surface transition-[border-color,box-shadow] duration-[140ms] focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    />
                    <button
                      type="button"
                      aria-label={`Mark set ${setIdx + 1} complete`}
                      aria-pressed={set.completed}
                      onClick={() =>
                        updateSet(exIdx, setIdx, { completed: !set.completed })
                      }
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-[140ms] ${
                        set.completed
                          ? "bg-light-secondary text-light-on-secondary"
                          : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      <Icon name="check" size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <CardFooter>
                <Button
                  variant="secondary"
                  className="py-2 px-gutter-md text-label-sm"
                  onClick={() => addSet(exIdx)}
                >
                  + Add Set
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Button
        variant="secondary"
        className="w-full"
        onClick={() => setPickerOpen(true)}
        icon={<Icon name="add" size={20} />}
      >
        Add Exercise from Library
      </Button>

      {/* Bottom Sheet Exercise Picker */}
      <BottomSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add Exercise"
        closeLabel="Close picker"
      >
        <InputField
          label="Search library"
          variant="search"
          placeholder="Bench press, squat, curl..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Icon name="search" size={20} />}
        />

        {libraryResults.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => addExercise(ex)}
            className="w-full text-left rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-3 flex items-center justify-between hover:border-light-primary active:scale-[0.99] transition-[transform,border-color,background-color] duration-[140ms]"
          >
            <div>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {ex.name}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {ex.muscleGroup} · {ex.equipment.join(", ") || "Bodyweight"}
              </p>
            </div>
            <Icon name="add_circle" size={22} className="text-light-primary dark:text-dark-primary" />
          </button>
        ))}
      </BottomSheet>
    </PulseShell>
  );
}
