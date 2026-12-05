"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useTranslation } from "@/i18n/useTranslation";

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <SectionHeading
        eyebrow={t.legal.privacyEyebrow}
        title={t.legal.privacyTitle}
        description={t.legal.privacyDesc}
      />

      <Card tone="white" padding="lg" className="space-y-4 text-sm text-charcoal/85 leading-relaxed">
        <p>{t.legal.privacyP1}</p>
        <p>{t.legal.privacyP2}</p>
        <p className="text-xs text-olive">{t.legal.privacyNote}</p>
      </Card>
    </div>
  );
}
