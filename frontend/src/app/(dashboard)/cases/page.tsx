"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { RiskBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/StateViews";
import { LinkButton } from "@/components/ui/Button";
import { deleteCaseApi, listCasesApi, type CaseRecord } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function CasesPage() {
  const { t } = useTranslation();
  const [cases, setCases] = useState<CaseRecord[]>([]);

  const load = () => {
    listCasesApi()
      .then((res) => setCases(res.cases))
      .catch(() => setCases([]));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteCaseApi(id);
      load();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.cases.title },
        ]}
      />

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
          {t.modules.cases.eyebrow}
        </p>
        <h2 className="text-2xl font-semibold text-charcoal mt-1">
          {t.modules.cases.title}
        </h2>
        <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl">
          {t.modules.cases.description}
        </p>
      </div>

      {cases.length === 0 ? (
        <EmptyState
          title={t.modules.cases.emptyTitle}
          description={t.modules.cases.emptyDesc}
          action={
            <LinkButton href="/investigations" variant="primary" size="sm">
              {t.modules.cases.createCta}
            </LinkButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {cases.map((c) => (
            <Card key={c.id} tone="white" padding="md" className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-olive">{c.case_ref}</p>
                <p className="text-sm font-semibold text-charcoal truncate">{c.title}</p>
                <p className="text-xs text-olive mt-0.5">
                  {c.evidence_count ?? 0} {t.dashboard.caseEvidenceCount}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <RiskBadge level={c.overall_assessment} />
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  aria-label={t.common.delete}
                  className="p-2 rounded-[8px] border border-border-subtle hover:bg-ivory text-olive hover:text-risk-high cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
