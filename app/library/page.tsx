"use client";

import { useEffect, useState } from "react";
import {
  BottomSheet,
  Card,
  CardBadge,
  Chip,
  Icon,
  InputField,
  PulseShell,
  PulseSkeleton,
  SegmentedTabs,
} from "@/components/ui";
import { api, type ExerciseDto, type ExerciseSummaryDto } from "@/lib/api";

const MUSCLE_FILTERS = [
  "All",
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Legs",
  "Core",
] as const;

export default function ExerciseLibraryPage() {
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState<string>("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [exercises, setExercises] = useState<ExerciseSummaryDto[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedSummary, setSelectedSummary] = useState<ExerciseSummaryDto | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<ExerciseDto | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    api
      .getFavoriteExercises()
      .then((slugs) => {
        const next: Record<string, boolean> = {};
        for (const s of slugs) next[s] = true;
        setFavorites(next);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getExercises({ search, muscle, limit: 40 })
        .then((res) => {
          setExercises(res.items);
          setTotal(res.total);
        })
        .catch(() => {
          setExercises([]);
          setTotal(0);
        })
        .finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [search, muscle]);

  const visibleExercises = favoritesOnly
    ? exercises.filter((ex) => favorites[ex.slug] || favorites[ex.id])
    : exercises;

  function toggleFavorite(slug: string) {
    setFavorites((prev) => ({ ...prev, [slug]: !prev[slug] }));
    api.toggleFavoriteExercise(slug).catch(() => {
      setFavorites((prev) => ({ ...prev, [slug]: !prev[slug] }));
    });
  }

  return (
    <PulseShell
      title="Exercise Library"
      activeTab="library"
      badge={`${total} exercises`}
    >
      <div className="sticky top-[calc(49px+max(16px,env(safe-area-inset-top)))] z-20 -mx-page-margin px-page-margin py-2.5 -mt-2 bg-light-surface/88 dark:bg-dark-surface/88 backdrop-blur-xl border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40">
        <InputField
          label="Search exercises"
          variant="search"
          placeholder="Bench press, squat, curl..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Icon name="search" size={20} />}
        />
      </div>

      {/* Filter Chips */}
      <div className="flex flex-col gap-gutter-sm">
        <SegmentedTabs
          ariaLabel="Library view"
          value={favoritesOnly ? "favorites" : "all"}
          onChange={(v) => setFavoritesOnly(v === "favorites")}
          options={[
            { value: "all", label: "All" },
            {
              value: "favorites",
              label: "Favorites",
              icon: <Icon name="star" size={14} filled={favoritesOnly} />,
            },
          ]}
        />

        <div className="-mx-page-margin px-page-margin flex items-center gap-gutter-sm overflow-x-auto no-scrollbar rail-fade-right pr-8">
          {MUSCLE_FILTERS.map((group) => (
            <Chip
              key={group}
              variant="filter"
              selected={muscle === group}
              onClick={() => setMuscle(group)}
              className="shrink-0"
            >
              {group}
            </Chip>
          ))}
        </div>
      </div>

      {/* Exercise Cards */}
      <PulseSkeleton
        name="exercise-library"
        loading={loading && exercises.length === 0}
        contentClassName="flex flex-col gap-gutter-sm"
      >
        {visibleExercises.map((ex) => {
          const isFav = Boolean(favorites[ex.slug] || favorites[ex.id]);
          return (
            <Card
              key={ex.id}
              variant="interactive"
              onClick={() => {
                setSelectedSummary(ex);
                setSelectedDetail(null);
                setSheetOpen(true);
                api
                  .getExercise(ex.slug)
                  .then(setSelectedDetail)
                  .catch(() => undefined);
              }}
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  {ex.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ex.image}
                      alt={ex.name}
                      loading="lazy"
                      className="w-11 h-11 rounded-md object-cover bg-light-surface-container-low dark:bg-dark-surface-container-low shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {ex.name}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {ex.muscleGroup} · {ex.equipment.join(", ") || "Bodyweight"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Favorite ${ex.name}`}
                  aria-pressed={isFav}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(ex.slug);
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors duration-[140ms] ${
                    isFav
                      ? "bg-tertiary-95 text-light-tertiary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }`}
                >
                  <Icon name="star" size={18} filled={isFav} />
                </button>
              </header>
            </Card>
          );
        })}
      </PulseSkeleton>

      {/* Exercise Detail Bottom Sheet */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={selectedDetail?.name ?? selectedSummary?.name ?? ""}
        subtitle={
          selectedDetail
            ? `${selectedDetail.primaryMuscles.join(", ")} · ${selectedDetail.equipment.join(", ")}`
            : selectedSummary
              ? `${selectedSummary.muscleGroup} · ${selectedSummary.equipment.join(", ")}`
              : undefined
        }
        closeLabel="Close details"
      >
        {(selectedDetail || selectedSummary) && (
          <>
            <div className="flex flex-wrap gap-1.5">
              <CardBadge tone="primary">
                {(selectedDetail ?? selectedSummary)!.muscleGroup}
              </CardBadge>
              {selectedDetail?.difficulty && (
                <CardBadge tone="neutral">{selectedDetail.difficulty}</CardBadge>
              )}
              {selectedDetail?.mechanic && (
                <CardBadge tone="secondary">{selectedDetail.mechanic}</CardBadge>
              )}
            </div>

            {selectedDetail?.video ? (
              <video
                src={selectedDetail.video}
                poster={selectedDetail.image ?? undefined}
                controls
                autoPlay
                loop
                muted
                playsInline
                className="w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low max-h-56 object-cover"
              />
            ) : (selectedDetail?.image ?? selectedSummary?.image) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(selectedDetail?.image ?? selectedSummary?.image)!}
                alt={(selectedDetail ?? selectedSummary)!.name}
                className="w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low max-h-56 object-cover"
              />
            ) : null}

            {selectedDetail?.description && (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedDetail.description}
              </p>
            )}
            {selectedDetail && selectedDetail.instructions.length > 0 && (
              <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                {selectedDetail.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            )}
          </>
        )}
      </BottomSheet>
    </PulseShell>
  );
}
