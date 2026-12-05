"use client";

import React from "react";
import { PhoneCall, ShieldAlert, ExternalLink, LockKeyhole } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useTranslation } from "@/i18n/useTranslation";

export default function SafetyPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <SectionHeading
        eyebrow={t.safetyPage.eyebrow}
        title={t.safetyPage.title}
        description={t.safetyPage.description}
      />

      <Card tone="sage" padding="lg" className="flex items-start gap-4">
        <PhoneCall className="w-6 h-6 text-burnt shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h3 className="text-base font-semibold text-charcoal">{t.safetyPage.urgentTitle}</h3>
          <p className="text-sm text-charcoal/85 mt-1 leading-relaxed">{t.safetyPage.urgentBody}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card tone="white" padding="lg">
          <LockKeyhole className="w-5 h-5 text-forest mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-charcoal">{t.safetyPage.neverShareTitle}</h3>
          <ul className="mt-3 space-y-2 text-sm text-charcoal/80 list-disc pl-5">
            {t.safetyPage.neverShareItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        <Card tone="white" padding="lg">
          <ShieldAlert className="w-5 h-5 text-burnt mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-charcoal">{t.safetyPage.tacticsTitle}</h3>
          <ul className="mt-3 space-y-2 text-sm text-charcoal/80 list-disc pl-5">
            {t.safetyPage.tacticsItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-charcoal">{t.safetyPage.channelsTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {t.safetyPage.channels.map((ch) => (
            <Card key={ch.name} tone="white" padding="md" className="flex flex-col justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-charcoal">{ch.name}</h4>
                <p className="text-xs sm:text-sm text-charcoal/75 mt-1">{ch.note}</p>
              </div>
              {ch.url && (
                <a
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline w-fit"
                >
                  {t.safetyPage.visitPortal}
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
