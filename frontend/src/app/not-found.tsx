"use client";

import React from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full space-y-6 text-center">
        <div className="flex justify-center">
          <BrandLogo href="/" size="md" />
        </div>
        <Card tone="white" padding="lg" className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-olive">
            {t.notFound.eyebrow}
          </p>
          <h1 className="text-2xl font-semibold text-charcoal">{t.notFound.title}</h1>
          <p className="text-sm text-charcoal/75">{t.notFound.body}</p>
          <div className="flex justify-center gap-3 pt-2">
            <LinkButton href="/" variant="primary" size="md">
              {t.notFound.homeBtn}
            </LinkButton>
            <LinkButton href="/dashboard" variant="outline" size="md">
              {t.notFound.dashBtn}
            </LinkButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
