"use client";

import React from "react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { useTranslation } from "@/i18n/useTranslation";

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-3xl">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.settings.title },
        ]}
      />

      <div>
        <h2 className="text-2xl font-semibold text-charcoal">{t.modules.settings.title}</h2>
        <p className="text-sm text-charcoal/80 mt-1">{t.modules.settings.subtitle}</p>
      </div>

      <Card tone="white" padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-charcoal">
              {t.modules.settings.langTitle}
            </h3>
            <p className="text-xs sm:text-sm text-olive mt-0.5">
              {t.modules.settings.langSubtitle}
            </p>
          </div>
          <LanguageSelector />
        </div>
      </Card>

      <Card tone="white" padding="lg" className="space-y-2">
        <h3 className="text-sm font-semibold text-charcoal">
          {t.modules.settings.motionTitle}
        </h3>
        <p className="text-xs sm:text-sm text-charcoal/75 leading-relaxed">
          {t.modules.settings.motionBody}
        </p>
      </Card>
    </div>
  );
}
