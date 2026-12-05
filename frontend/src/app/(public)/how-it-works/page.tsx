"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function HowItWorksPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <SectionHeading
        eyebrow={t.howItWorks.eyebrow}
        title={t.howItWorks.title}
        description={t.howItWorks.description}
      />

      <div className="space-y-4">
        {t.howItWorks.steps.map((step) => (
          <Card
            key={step.number}
            tone="white"
            padding="lg"
            className="flex flex-col sm:flex-row gap-4 sm:gap-6"
          >
            <span className="text-lg font-semibold text-burnt tracking-widest shrink-0">
              {step.number}
            </span>
            <div>
              <h3 className="text-base font-semibold text-charcoal">{step.title}</h3>
              <p className="text-sm text-charcoal/80 mt-1.5 leading-relaxed">{step.detail}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/dashboard" variant="primary" size="md">
          {t.howItWorks.ctaPrimary}
        </LinkButton>
        <LinkButton href="/safety" variant="outline" size="md">
          {t.howItWorks.ctaSecondary}
        </LinkButton>
      </div>
    </div>
  );
}
