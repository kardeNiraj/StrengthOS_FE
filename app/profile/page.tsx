"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BottomSheet,
  Button,
  Card,
  CardBadge,
  Chip,
  HoldConfirmButton,
  Icon,
  InputField,
  PulseShell,
  SegmentedTabs,
} from "@/components/ui";
import { api, type BiologicalSex, type BodyWeightResponse } from "@/lib/api";
import { clearStoredUserId, getStoredUserId } from "@/lib/user";

const GOALS = ["Strength PRs", "Build Muscle", "Lose Fat", "Maintain"] as const;

export default function ProfileSettingsPage() {
  const router = useRouter();
  const [data, setData] = useState<BodyWeightResponse | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [heightCm, setHeightCm] = useState("175");
  const [age, setAge] = useState("26");
  const [sex, setSex] = useState<BiologicalSex>("male");
  const [goal, setGoal] = useState("Strength PRs");
  const [weeklyTarget, setWeeklyTarget] = useState<"3" | "4" | "5" | "6">("4");
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const userId = getStoredUserId();
    if (!userId) {
      router.replace("/onboarding");
      return;
    }
    api
      .getBodyWeight()
      .then((res) => {
        setData(res);
        setDisplayName(res.profile.displayName);
        setHeightCm(String(res.profile.heightCm));
        setAge(String(res.profile.age));
        setSex(res.profile.sex);
        setGoal(res.profile.goal);
        const wt = String(res.profile.weeklyTarget);
        if (wt === "3" || wt === "4" || wt === "5" || wt === "6") {
          setWeeklyTarget(wt);
        }
      })
      .catch(() => {
        // Offline fallback
      });
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const userId = getStoredUserId();
    if (!userId) return;
    setSaving(true);
    setSavedBanner(null);
    try {
      await api.updateUser(userId, {
        displayName: displayName.trim() || "Athlete",
        heightCm: Number(heightCm) || 175,
        age: Number(age) || 26,
        sex,
        goal,
        weeklyTarget: Number(weeklyTarget),
      });
      const updated = await api.getBodyWeight();
      setData(updated);
      setSavedBanner("Profile updated");
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    clearStoredUserId();
    router.replace("/onboarding?mode=login");
  }

  async function handleReset() {
    const userId = getStoredUserId();
    if (userId) {
      await api.deleteUser(userId).catch(() => undefined);
    }
    clearStoredUserId();
    setResetOpen(false);
    router.replace("/onboarding");
  }

  const initials = (displayName.trim() || "A").slice(0, 2).toUpperCase();

  return (
    <PulseShell title="Profile Settings" activeTab="home" icon="user">
      {savedBanner && (
        <div className="rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-gutter-md py-2 font-label text-label-sm">
          {savedBanner}
        </div>
      )}

      {/* Identity Card */}
      <Card variant="elevated">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-12 h-12 rounded-full liquid-glass-blue text-light-on-primary flex items-center justify-center font-headline text-headline-md">
              {initials}
            </div>
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {displayName.trim() || "Athlete"}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {data?.profile.email ? `${data.profile.email} · ` : ""}
                {goal} · {weeklyTarget} days/wk
              </p>
            </div>
          </div>
          {data?.summary.bmi && (
            <CardBadge
              tone={data.summary.isMovingTowardHealthy ? "secondary" : "error"}
            >
              BMI {data.summary.bmi.toFixed(1)}
            </CardBadge>
          )}
        </div>
      </Card>

      {/* Personal Details Form */}
      <Card variant="elevated">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Personal Details
        </h2>
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <InputField
            id="prof-name"
            label="First name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-gutter-sm">
            <InputField
              id="prof-height"
              label="Height (cm)"
              type="number"
              min={100}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
            />
            <InputField
              id="prof-age"
              label="Age (years)"
              type="number"
              min={12}
              max={110}
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              Sex
            </span>
            <SegmentedTabs
              ariaLabel="Sex"
              value={sex}
              onChange={setSex}
              options={[
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
                { value: "other", label: "Other" },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              Primary focus
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {GOALS.map((g) => (
                <Chip
                  key={g}
                  variant="filter"
                  selected={goal === g}
                  onClick={() => setGoal(g)}
                >
                  {g}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              Weekly sessions target
            </span>
            <SegmentedTabs
              ariaLabel="Weekly sessions target"
              value={weeklyTarget}
              onChange={setWeeklyTarget}
              options={[
                { value: "3", label: "3 days" },
                { value: "4", label: "4 days" },
                { value: "5", label: "5 days" },
                { value: "6", label: "6 days" },
              ]}
            />
          </div>

          <Button type="submit" variant="glass-blue" disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Card>

      {/* Account Lifecycle */}
      <Card variant="elevated">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Account Lifecycle
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Sign out to switch accounts on this device, or reset your profile permanently
        </p>
        <div className="flex flex-col gap-gutter-sm">
          <Button
            variant="secondary"
            className="w-full"
            onClick={handleSignOut}
          >
            Sign Out
          </Button>
          <Button
            variant="secondary"
            className="w-full text-light-error dark:text-dark-error"
            onClick={() => setResetOpen(true)}
          >
            Reset / Delete Profile
          </Button>
        </div>
      </Card>

      <BottomSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Profile"
        subtitle="Deletes your profile, workouts, and weigh-ins"
        closeLabel="Cancel reset"
      >
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This permanently clears your current StrengthOS data and returns to onboarding.
        </p>
        <div className="flex flex-col gap-gutter-sm pt-2">
          <HoldConfirmButton
            variant="danger"
            label="Hold to Reset Profile"
            holdingLabel="Resetting..."
            icon={<Icon name="delete" size={18} />}
            onConfirm={handleReset}
          />
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setResetOpen(false)}
          >
            Cancel
          </Button>
        </div>
      </BottomSheet>
    </PulseShell>
  );
}
