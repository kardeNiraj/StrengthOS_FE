"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  CardBadge,
  Chip,
  HoldConfirmButton,
  Icon,
  InputField,
  SegmentedTabs,
  StickyHeader,
} from "@/components/ui";
import { API_BASE, api, type BiologicalSex } from "@/lib/api";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { setStoredAuthToken, setStoredUserId } from "@/lib/user";

const GOALS = ["Strength PRs", "Build Muscle", "Lose Fat", "Maintain"] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const stepRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<"register" | "login">(() => {
    if (typeof window === "undefined") return "register";
    return new URLSearchParams(window.location.search).get("mode") === "login"
      ? "login"
      : "register";
  });
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [heightCm, setHeightCm] = useState("175");
  const [age, setAge] = useState("26");
  const [sex, setSex] = useState<BiologicalSex>("male");

  const [weightKg, setWeightKg] = useState("74.2");
  const [goal, setGoal] = useState<string>("Strength PRs");
  const [weeklyTarget, setWeeklyTarget] = useState<"3" | "4" | "5" | "6">("4");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = stepRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }, stepRef);
    return () => ctx.revert();
  }, [step, mode]);

  const hNum = Math.max(100, Math.min(250, Number(heightCm) || 175));
  const wNum = Math.max(30, Math.min(300, Number(weightKg) || 74.2));
  const hSq = (hNum / 100) ** 2;
  const bmi = Math.round((wNum / hSq) * 10) / 10;
  const expectedWeightKg = Math.round(21.7 * hSq * 10) / 10;
  const healthyMinKg = Math.round(18.5 * hSq * 10) / 10;
  const healthyMaxKg = Math.round(24.9 * hSq * 10) / 10;
  const inHealthyRange = bmi >= 18.5 && bmi <= 24.9;

  async function handleFinish() {
    setSaving(true);
    setError(null);
    try {
      const { token, user } = await api.register({
        email: email.trim(),
        password,
        displayName: displayName.trim() || "Athlete",
        heightCm: hNum,
        age: Math.max(12, Math.min(110, Math.round(Number(age) || 26))),
        sex,
        goal,
        weeklyTarget: Number(weeklyTarget),
      });
      setStoredAuthToken(token);
      setStoredUserId(user.id);
      await api.createBodyWeight({
        weightKg: wNum,
        date: new Date().toISOString().slice(0, 10),
      });
      router.replace("/");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg && !msg.includes("Failed to fetch")
          ? msg
          : `Cannot reach backend at ${API_BASE}.`,
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { token, user } = await api.login({
        email: email.trim(),
        password,
      });
      setStoredAuthToken(token);
      setStoredUserId(user.id);
      router.replace("/");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg && !msg.includes("Failed to fetch")
          ? msg
          : `Cannot reach backend at ${API_BASE}.`,
      );
    } finally {
      setSaving(false);
    }
  }

  function handleStep1Continue() {
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError(null);
    setStep(2);
  }

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen flex flex-col md:my-6 md:min-h-[calc(100vh-48px)] md:rounded-xl md:border md:border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:shadow-sm">
        <StickyHeader
          title="StrengthOS"
          badge={mode === "login" ? "Sign In" : `Step ${step} of 3`}
          showMenu={false}
        />

        <main className="flex-1 px-page-margin pt-gutter-md pb-12 flex flex-col gap-section">
          <SegmentedTabs
            ariaLabel="Account mode"
            value={mode}
            onChange={(next) => {
              setMode(next);
              setError(null);
            }}
            options={[
              { value: "register", label: "Create Account" },
              { value: "login", label: "Sign In" },
            ]}
          />

          {error && (
            <div className="rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-2.5 text-body-sm">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <div ref={stepRef} className="flex flex-col gap-section">
              <Card variant="elevated">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Welcome Back
                  </h2>
                  <CardBadge tone="primary">Account</CardBadge>
                </header>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Sign in with your email and password to load your workouts and body-weight history.
                </p>
                <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md pt-1">
                  <InputField
                    id="login-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <InputField
                    id="login-password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    variant="glass-blue"
                    disabled={saving}
                    className="w-full mt-1"
                  >
                    {saving ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </Card>
            </div>
          ) : (
            <>
          {/* Step Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
            <div
              className="h-full rounded-full liquid-glass-blue transition-[width] duration-[280ms] ease-[var(--ease-surface-enter)]"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>

          <div ref={stepRef} className="flex flex-col gap-section">
            {step === 1 && (
              <Card variant="elevated">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Your Profile
                  </h2>
                  <CardBadge tone="primary">Basics</CardBadge>
                </header>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Create your account to sync workouts and compute your healthy BMI target
                </p>

                <div className="flex flex-col gap-gutter-md pt-1">
                  <InputField
                    id="onb-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <InputField
                    id="onb-password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <InputField
                    id="onb-name"
                    label="First name"
                    type="text"
                    placeholder="Niraj"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <InputField
                      id="onb-height"
                      label="Height (cm)"
                      type="number"
                      min={100}
                      max={250}
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                    />
                    <InputField
                      id="onb-age"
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
                </div>

                <Button
                  variant="glass-blue"
                  className="w-full mt-2"
                  onClick={handleStep1Continue}
                >
                  Continue
                </Button>
              </Card>
            )}

            {step === 2 && (
              <>
                <Card variant="elevated">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Weight & Training Goal
                    </h2>
                    <CardBadge tone={inHealthyRange ? "secondary" : "tertiary"}>
                      BMI {bmi.toFixed(1)}
                    </CardBadge>
                  </header>

                  <InputField
                    id="onb-weight"
                    label="Current weight (kg)"
                    type="number"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    hint={`Healthy range for ${hNum} cm: ${healthyMinKg}–${healthyMaxKg} kg`}
                  />

                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                      Primary goal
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
                </Card>

                <div className="flex gap-gutter-sm">
                  <Button
                    variant="secondary"
                    className="w-1/3"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    variant="glass-blue"
                    className="w-2/3"
                    onClick={() => setStep(3)}
                  >
                    Review Plan
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <Card variant="elevated">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Ready, {displayName.trim() || "Athlete"}
                    </h2>
                    <CardBadge tone="secondary">BMI {bmi.toFixed(1)}</CardBadge>
                  </header>

                  <div className="grid grid-cols-2 gap-gutter-md py-2">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Starting Weight
                      </p>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {wNum.toFixed(1)} kg
                      </p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Expected Weight
                      </p>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {expectedWeightKg.toFixed(1)} kg
                      </p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Primary Goal
                      </p>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {goal}
                      </p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Weekly Target
                      </p>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {weeklyTarget} sessions
                      </p>
                    </div>
                  </div>
                </Card>

                <div className="flex flex-col gap-gutter-sm">
                  <HoldConfirmButton
                    label={saving ? "Setting up..." : "Hold to Enter StrengthOS"}
                    holdingLabel="Hold to confirm..."
                    disabled={saving}
                    icon={<Icon name="check_circle" size={20} />}
                    onConfirm={handleFinish}
                  />
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={saving}
                    onClick={() => setStep(2)}
                  >
                    Back
                  </Button>
                </div>
              </>
            )}
          </div>
          </>
          )}
        </main>
      </div>
    </div>
  );
}
