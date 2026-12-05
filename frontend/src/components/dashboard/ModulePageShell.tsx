"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { useTranslation } from "@/i18n/useTranslation";

interface ModulePageShellProps {
  title: string;
  eyebrow: string;
  description: string;
  statusLabel: string;
  statusTone?: "neutral" | "sage" | "forest" | "orange";
  instructions: string[];
  children: React.ReactNode;
  resultsSlot: React.ReactNode;
}

export function ModulePageShell({
  title,
  eyebrow,
  description,
  statusLabel,
  statusTone = "neutral",
  instructions,
  children,
  resultsSlot,
}: ModulePageShellProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: title },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
            {eyebrow}
          </p>
          <h2 className="text-2xl font-semibold text-charcoal mt-1">{title}</h2>
          <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl leading-relaxed">
            {description}
          </p>
        </div>
        <Badge tone={statusTone} className="shrink-0 w-fit">
          {statusLabel}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <Card tone="white" padding="lg">
            {children}
          </Card>

          <Card tone="white" padding="lg">
            <h3 className="text-sm font-semibold text-charcoal mb-3">
              {t.common.analysisAndFindings}
            </h3>
            {resultsSlot}
          </Card>
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <Card tone="sage" padding="md">
            <h3 className="text-sm font-semibold text-charcoal mb-2.5">
              {t.common.howToUse}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-charcoal/85 list-disc pl-4">
              {instructions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>

          <Card tone="white" padding="md">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-olive mb-1.5">
              {t.common.evidenceIntegrityTitle}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal/75 leading-relaxed">
              {t.common.evidenceIntegrityBody}
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
