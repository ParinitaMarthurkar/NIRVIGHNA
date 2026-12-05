"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Building2,
  IndianRupee,
  Link2,
  MessageSquareWarning,
  Network,
  PhoneCall,
  Scale,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateViews";
import { listCasesApi, type CaseRecord } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function DashboardPage() {
  const { t } = useTranslation();
  const [cases, setCases] = useState<CaseRecord[]>([]);

  useEffect(() => {
    listCasesApi()
      .then((res) => setCases(res.cases.slice(0, 4)))
      .catch(() => setCases([]));
  }, []);

  const quickActions = [
    { label: t.dashboard.quickActions.scanUrl, href: "/url-scanner", Icon: Link2 },
    { label: t.dashboard.quickActions.analyseMessage, href: "/message-analyzer", Icon: MessageSquareWarning },
    { label: t.dashboard.quickActions.checkPayment, href: "/payment-analyzer", Icon: IndianRupee },
    { label: t.dashboard.quickActions.startInvestigation, href: "/investigations", Icon: Network },
  ];

  const modules = [
    {
      id: "url",
      href: "/url-scanner",
      Icon: Link2,
      name: t.modules.urlScanner.title,
      desc: t.modules.urlScanner.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "msg",
      href: "/message-analyzer",
      Icon: MessageSquareWarning,
      name: t.modules.messageAnalyzer.title,
      desc: t.modules.messageAnalyzer.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "pay",
      href: "/payment-analyzer",
      Icon: IndianRupee,
      name: t.modules.paymentAnalyzer.title,
      desc: t.modules.paymentAnalyzer.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "aud",
      href: "/audio-analysis",
      Icon: AudioLines,
      name: t.modules.audioAnalysis.title,
      desc: t.modules.audioAnalysis.description,
      badge: t.moduleStatus.modelPending,
      tone: "orange" as const,
    },
    {
      id: "id",
      href: "/identity-verification",
      Icon: Building2,
      name: t.modules.identityVerification.title,
      desc: t.modules.identityVerification.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "inv",
      href: "/investigations",
      Icon: Network,
      name: t.modules.investigations.title,
      desc: t.modules.investigations.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card tone="white" padding="lg" className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-olive">
              {t.dashboard.eyebrow}
            </p>
            <h2 className="text-2xl font-semibold text-charcoal mt-1">
              {t.dashboard.welcomeTitle}
            </h2>
            <p className="text-sm text-charcoal/75 mt-2 max-w-2xl leading-relaxed">
              {t.dashboard.welcomeBody}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {quickActions.map((action) => (
              <LinkButton
                key={action.href}
                href={action.href}
                variant="outline"
                size="md"
                className="justify-between w-full"
              >
                <span className="inline-flex items-center gap-2">
                  <action.Icon className="w-4 h-4 text-forest" aria-hidden="true" />
                  {action.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-olive" aria-hidden="true" />
              </LinkButton>
            ))}
          </div>
        </Card>

        <Card tone="sage" padding="lg" className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-burnt">
              <PhoneCall className="w-4.5 h-4.5" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                {t.dashboard.safetyLabel}
              </span>
            </div>
            <h3 className="text-base font-semibold text-charcoal">
              {t.dashboard.safetyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed">
              {t.dashboard.safetyBody}
            </p>
          </div>
          <LinkButton href="/complaints" variant="primary" size="sm" className="w-fit">
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            {t.dashboard.safetyButton}
          </LinkButton>
        </Card>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-charcoal">{t.dashboard.modulesTitle}</h2>
          <p className="text-xs sm:text-sm text-olive mt-0.5">{t.dashboard.modulesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <Card key={mod.id} tone="white" hoverLift padding="md" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-8 h-8 rounded-[9px] bg-sage/75 flex items-center justify-center text-forest">
                    <mod.Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <Badge tone={mod.tone}>{mod.badge}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-charcoal">{mod.name}</h3>
                <p className="text-xs sm:text-sm text-charcoal/75 mt-1 leading-relaxed">
                  {mod.desc}
                </p>
              </div>
              <LinkButton href={mod.href} variant="outline" size="sm" className="w-fit">
                {t.common.open}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </LinkButton>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-charcoal">{t.dashboard.recentTitle}</h2>
            <p className="text-xs sm:text-sm text-olive mt-0.5">{t.dashboard.recentSubtitle}</p>
          </div>
          <LinkButton href="/cases" variant="ghost" size="sm">
            {t.dashboard.viewCases}
          </LinkButton>
        </div>

        {cases.length === 0 ? (
          <EmptyState
            title={t.dashboard.emptyTitle}
            description={t.dashboard.emptyBody}
            action={
              <LinkButton href="/investigations" variant="primary" size="sm">
                {t.dashboard.emptyCta}
              </LinkButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cases.map((c) => (
              <Card key={c.id} tone="white" padding="md" className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-olive">{c.case_ref}</p>
                  <p className="text-sm font-semibold text-charcoal truncate">{c.title}</p>
                  <p className="text-xs text-olive mt-0.5">
                    {c.evidence_count ?? 0} {t.dashboard.caseEvidenceCount}
                  </p>
                </div>
                <RiskBadge level={c.overall_assessment} />
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
