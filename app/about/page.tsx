"use client";

import { Card, Icon, PulseShell } from "@/components/ui";

export default function AboutPage() {
  return (
    <PulseShell title="About" activeTab="home" icon="info">
      {/* App Identity Card */}
      <Card
        variant="elevated"
        className="rounded-xl p-gutter-lg items-center text-center"
      >
        <div className="w-16 h-16 rounded-lg liquid-glass-blue text-light-on-primary flex items-center justify-center">
          <Icon name="fitness_center" size={32} />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface">
            StrengthOS
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Version 1.0.0
          </span>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
          A focused gym tracker built around progressive overload, clean strength analytics, and BMI-guided body-weight monitoring.
        </p>
      </Card>

      {/* Credits & Acknowledgements */}
      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Credits & Acknowledgements
        </h3>
        <Card variant="elevated" className="rounded-xl">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Design & Engineering
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Niraj Karde
            </span>
          </div>
          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Frontend & Motion
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Next.js · GSAP · Boneyard
            </span>
          </div>
          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Backend & Storage
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              NestJS · Cloudflare D1 & R2
            </span>
          </div>
          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Exercise Catalog
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              MoveKit (849 exercises)
            </span>
          </div>
        </Card>
      </section>

      {/* Privacy & Information */}
      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Privacy & Information
        </h3>
        <Card variant="elevated" className="rounded-xl">
          <div className="flex flex-col gap-1">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              User-Scoped Cloud Storage
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your workout logs, body-weight entries, and BMI profile are isolated per user ID in Cloudflare D1, with private media signed per request.
            </p>
          </div>
          <div className="h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Dataset License
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
              CC BY 4.0 · MoveKit
            </span>
          </div>
        </Card>
      </section>
    </PulseShell>
  );
}
