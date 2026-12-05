"use client";

import React from "react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { useTranslation } from "@/i18n/useTranslation";

export default function ProfilePage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-3xl">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.profile.title },
        ]}
      />

      <div>
        <h2 className="text-2xl font-semibold text-charcoal">{t.modules.profile.title}</h2>
        <p className="text-sm text-charcoal/80 mt-1">{t.modules.profile.subtitle}</p>
      </div>

      <Card tone="white" padding="lg" className="space-y-2">
        <p className="text-sm font-medium text-charcoal">{t.modules.profile.sessionTitle}</p>
        <p className="text-xs sm:text-sm text-olive">{t.modules.profile.sessionLocal}</p>
      </Card>
    </div>
  );
}
