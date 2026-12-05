"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useTranslation } from "@/i18n/useTranslation";

export default function TermsPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <SectionHeading
        eyebrow={t.legal.termsEyebrow}
        title={t.legal.termsTitle}
        description={t.legal.termsDesc}
      />

      <Card tone="white" padding="lg" className="space-y-4 text-sm text-charcoal/85 leading-relaxed">
        <p>{t.legal.termsP1}</p>
        <p>{t.legal.termsP2}</p>
      </Card>
    </div>
  );
}
