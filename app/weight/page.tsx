"use client";

import { useEffect, useState } from "react";
import {
  BottomSheet,
  Button,
  Card,
  CardBadge,
  HoldConfirmButton,
  Icon,
  InputField,
  PulseShell,
  PulseSkeleton,
  SegmentedTabs,
  TrendChart,
} from "@/components/ui";
import {
  api,
  type BiologicalSex,
  type BodyWeightEntry,
  type BodyWeightSummary,
} from "@/lib/api";
import {
  formatWeight,
  fromDisplayWeight,
  getWeightUnit,
  toDisplayWeight,
} from "@/lib/units";
import { getStoredUserId } from "@/lib/user";

export default function BodyWeightPage() {
  const [entries, setEntries] = useState<BodyWeightEntry[]>([]);
  const [summary, setSummary] = useState<BodyWeightSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [heightInput, setHeightInput] = useState("175");
  const [ageInput, setAgeInput] = useState("26");
  const [sexInput, setSexInput] = useState<BiologicalSex>("male");
  const [savingProfile, setSavingProfile] = useState(false);

  const [weightInput, setWeightInput] = useState("74.2");
  const [dateInput, setDateInput] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const unit = getWeightUnit();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BodyWeightEntry | null>(null);
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [range, setRange] = useState<"6w" | "4w" | "all">("6w");

  async function refresh() {
    try {
      const data = await api.getBodyWeight();
      setEntries(data.entries);
      setSummary(data.summary);
      setHeightInput(String(data.profile.heightCm));
      setAgeInput(String(data.profile.age));
      setSexInput(data.profile.sex);
    } catch {
      // Backend offline fallback
    }
  }

  useEffect(() => {
    let cancelled = false;
    api
      .getBodyWeight()
      .then((data) => {
        if (cancelled) return;
        setEntries(data.entries);
        setSummary(data.summary);
        setHeightInput(String(data.profile.heightCm));
        setAgeInput(String(data.profile.age));
        setSexInput(data.profile.sex);
      })
      .catch(() => {
        // Backend offline fallback
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const h = Number(heightInput);
    const a = Number(ageInput);
    if (!Number.isFinite(h) || !Number.isFinite(a)) return;
    setSavingProfile(true);
    try {
      const userId = getStoredUserId();
      if (userId) {
        await api.updateUser(userId, { heightCm: h, age: a, sex: sexInput });
      } else {
        await api.updateBodyProfile({ heightCm: h, age: a, sex: sexInput });
      }
      await refresh();
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(weightInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    const weightKg = fromDisplayWeight(numeric, unit);

    if (editingId) {
      await api.updateBodyWeight(editingId, {
        weightKg,
        date: dateInput,
      });
      setEditingId(null);
    } else {
      await api.createBodyWeight({ weightKg, date: dateInput });
    }
    await refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget || deletingId) return;
    const id = deleteTarget.id;
    setDeletingId(id);
    setDeleteSheetOpen(false);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    try {
      await api.deleteBodyWeight(id);
      await refresh();
    } catch {
      await refresh();
    } finally {
      setDeletingId(null);
    }
  }

  const sliced =
    range === "4w" ? entries.slice(0, 4) : range === "6w" ? entries.slice(0, 6) : entries;
  const chartValues = [...sliced].reverse().map((e) => e.weightKg);
  const chartLabels = [...sliced].reverse().map((e) => e.date.slice(5));

  const latestWeight = summary?.latestWeightKg ?? null;
  const deltaKg = summary?.deltaKg ?? 0;
  const towardHealthy = summary?.isMovingTowardHealthy ?? true;

  return (
    <PulseShell
      title="Body Weight"
      activeTab="weight"
      icon="monitor_weight"
      badge={latestWeight !== null ? formatWeight(latestWeight, unit) : "--"}
    >
      {/* BMI Profile & Expected Weight */}
      <Card variant="elevated">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            BMI & Expected Weight
          </h2>
          {summary?.bmi !== null && summary?.bmi !== undefined && (
            <CardBadge tone={towardHealthy ? "secondary" : "error"}>
              BMI {summary.bmi.toFixed(1)} · {summary.bmiCategory}
            </CardBadge>
          )}
        </header>

        <div className="grid grid-cols-2 gap-gutter-sm py-1">
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Expected Weight
            </p>
            <p className="font-display text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {summary?.expectedWeightKg ? `${summary.expectedWeightKg.toFixed(1)} kg` : "66.5 kg"}
            </p>
          </div>
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Healthy Range
            </p>
            <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {summary ? `${summary.healthyMinKg}–${summary.healthyMaxKg} kg` : "56.7–76.3 kg"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-gutter-sm pt-1 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <InputField
              id="bmi-height"
              label="Height (cm)"
              type="number"
              min={100}
              max={250}
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
            />
            <InputField
              id="bmi-age"
              label="Age (years)"
              type="number"
              min={12}
              max={110}
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
            />
          </div>

          <SegmentedTabs
            ariaLabel="Sex"
            value={sexInput}
            onChange={setSexInput}
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
              { value: "other", label: "Other" },
            ]}
          />

          <Button type="submit" variant="secondary" disabled={savingProfile} className="w-full py-2">
            {savingProfile ? "Saving..." : "Update BMI Profile"}
          </Button>
        </form>
      </Card>

      {/* Log Entry */}
      <Card variant="elevated">
        <header className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {editingId ? "Edit Entry" : "Log Entry"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary"
            >
              Cancel
            </button>
          )}
        </header>
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <InputField
              id="bw-weight"
              label={`Body weight (${unit})`}
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              hint="Morning weigh-in"
            />
            <InputField
              id="bw-date"
              label="Date"
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
            />
          </div>
          <Button type="submit" variant="glass-blue" className="w-full">
            {editingId ? "Update Weight" : "Record Weight"}
          </Button>
        </form>
      </Card>

      {/* Progression Chart */}
      <Card variant="elevated">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Progression
          </h2>
          <CardBadge tone={towardHealthy ? "secondary" : "error"}>
            {deltaKg > 0 ? `+${deltaKg}` : deltaKg} kg
          </CardBadge>
        </header>
        <SegmentedTabs
          ariaLabel="Time range"
          value={range}
          onChange={setRange}
          options={[
            { value: "6w", label: "6 Weeks" },
            { value: "4w", label: "4 Weeks" },
            { value: "all", label: "All" },
          ]}
        />
        <TrendChart
          values={chartValues.length > 0 ? chartValues : [75.8, 75.4, 75.1, 74.8, 74.5, 74.2]}
          labels={chartLabels.length > 0 ? chartLabels : undefined}
        />
      </Card>

      {/* History */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          History
        </h2>
        <PulseSkeleton
          name="body-weight-history"
          loading={loading}
          contentClassName="flex flex-col gap-gutter-sm"
        >
          {entries.map((entry) => (
            <Card key={entry.id} variant="elevated">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatWeight(entry.weightKg, unit)}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {entry.date}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="icon"
                    aria-label={`Edit ${entry.date}`}
                    onClick={() => {
                      setEditingId(entry.id);
                      setWeightInput(String(toDisplayWeight(entry.weightKg, unit)));
                      setDateInput(entry.date);
                    }}
                    icon={<Icon name="edit" size={18} />}
                  />
                  <Button
                    variant="icon"
                    disabled={deletingId === entry.id}
                    aria-label={`Delete ${entry.date}`}
                    onClick={() => {
                      setDeleteTarget(entry);
                      setDeleteSheetOpen(true);
                    }}
                    icon={<Icon name="delete" size={18} className="text-light-error dark:text-dark-error" />}
                  />
                </div>
              </div>
            </Card>
          ))}
        </PulseSkeleton>
      </section>

      <BottomSheet
        open={deleteSheetOpen}
        onClose={() => setDeleteSheetOpen(false)}
        title="Delete Weight Entry"
        subtitle={
          deleteTarget
            ? `${deleteTarget.weightKg.toFixed(1)} kg · ${deleteTarget.date}`
            : undefined
        }
        closeLabel="Cancel delete"
      >
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This removes the weigh-in from your progression history and BMI trend.
        </p>
        <div className="flex flex-col gap-gutter-sm pt-2">
          <HoldConfirmButton
            variant="danger"
            label="Hold to Delete"
            holdingLabel="Deleting..."
            disabled={Boolean(deletingId)}
            icon={<Icon name="delete" size={18} />}
            onConfirm={confirmDelete}
          />
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setDeleteSheetOpen(false)}
          >
            Cancel
          </Button>
        </div>
      </BottomSheet>
    </PulseShell>
  );
}
