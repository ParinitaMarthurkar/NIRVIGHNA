"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <SectionHeading
        eyebrow={t.about.eyebrow}
        title={t.about.title}
        description={t.about.description}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card tone="white" padding="lg">
          <h3 className="text-base font-semibold text-charcoal">{t.about.card1Title}</h3>
          <p className="text-sm text-charcoal/80 mt-2 leading-relaxed">{t.about.card1Body}</p>
        </Card>

        <Card tone="white" padding="lg">
          <h3 className="text-base font-semibold text-charcoal">{t.about.card2Title}</h3>
          <p className="text-sm text-charcoal/80 mt-2 leading-relaxed">{t.about.card2Body}</p>
        </Card>
      </div>

      <Card
        tone="sage"
        padding="lg"
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <h3 className="text-base font-semibold text-charcoal">{t.about.ctaTitle}</h3>
          <p className="text-sm text-charcoal/80 mt-1">{t.about.ctaBody}</p>
        </div>
        <LinkButton href="/dashboard" variant="primary" size="md">
          {t.about.ctaButton}
        </LinkButton>
      </Card>
    </div>
  );
}
