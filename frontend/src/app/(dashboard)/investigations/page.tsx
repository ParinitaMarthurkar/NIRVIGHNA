"use client";

import React, { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateViews";
import {
  correlateCaseApi,
  createCaseApi,
  listCasesApi,
  type CaseRecord,
  type InvestigationCorrelationResponse,
} from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function InvestigationsPage() {
  const { t, language } = useTranslation();
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [correlation, setCorrelation] = useState<InvestigationCorrelationResponse | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCases = async () => {
    try {
      const res = await listCasesApi();
      setCases(res.cases);
      if (res.cases.length > 0 && !selectedCaseId) {
        setSelectedCaseId(res.cases[0].id);
      }
    } catch {
      // handled on action
    }
  };

  useEffect(() => {
    let active = true;
    listCasesApi()
      .then((res) => {
        if (!active) return;
        setCases(res.cases);
        if (res.cases.length > 0) {
          setSelectedCaseId((prev) => prev || res.cases[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newTitle.trim()) return;
    setLoading(true);
    try {
      const created = await createCaseApi(newTitle.trim(), newDesc.trim());
      setNewTitle("");
      setNewDesc("");
      await refreshCases();
      setSelectedCaseId(created.id);
    } catch (err) {
      setError(
        `${t.common.backendErrorPrefix} ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCorrelate = async () => {
    if (!selectedCaseId) return;
    setError(null);
    setLoading(true);
    try {
      const res = await correlateCaseApi(selectedCaseId, language);
      setCorrelation(res);
    } catch (err) {
      setError(
        `${t.common.backendErrorPrefix} ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.investigations.title },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
            {t.modules.investigations.eyebrow}
          </p>
          <h2 className="text-2xl font-semibold text-charcoal mt-1">
            {t.modules.investigations.title}
          </h2>
          <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl leading-relaxed">
            {t.modules.investigations.description}
          </p>
        </div>
        <Badge tone="sage" className="shrink-0 w-fit">
          {t.moduleStatus.ready}
        </Badge>
      </div>

      {error && <ErrorState description={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card tone="white" padding="lg" className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-semibold text-charcoal">
            {t.modules.investigations.createCaseTitle}
          </h3>
          <form onSubmit={handleCreateCase} className="space-y-3">
            <Input
              id="new-case-title"
              label={t.modules.investigations.caseTitleLabel}
              placeholder={t.modules.investigations.caseTitlePlaceholder}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
            <Input
              id="new-case-desc"
              label={t.modules.investigations.caseDescLabel}
              placeholder={t.modules.investigations.caseDescPlaceholder}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" disabled={loading}>
              {t.modules.investigations.createCaseBtn}
            </Button>
          </form>
        </Card>

        <Card tone="white" padding="lg" className="lg:col-span-7 space-y-4">
          <Select
            id="active-case-select"
            label={t.modules.investigations.selectCaseLabel}
            value={selectedCaseId}
            onChange={(e) => {
              setSelectedCaseId(e.target.value);
              setCorrelation(null);
            }}
            options={
              cases.length === 0
                ? [{ value: "", label: t.modules.investigations.emptyTitle }]
                : cases.map((c) => ({
                    value: c.id,
                    label: `${c.case_ref} — ${c.title} (${c.evidence_count ?? 0})`,
                  }))
            }
          />
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!selectedCaseId || loading}
            onClick={handleCorrelate}
          >
            {t.modules.investigations.correlateBtn}
          </Button>

          {!selectedCaseId ? (
            <EmptyState
              title={t.modules.investigations.emptyTitle}
              description={t.modules.investigations.emptyDesc}
            />
          ) : correlation ? (
            <div className="space-y-4 pt-2 border-t border-border-subtle">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-olive">
                  {correlation.case_ref}
                </span>
                <RiskBadge level={correlation.overall_assessment} />
              </div>

              <div className="rounded-[10px] bg-sage/50 p-3.5 border border-border-subtle text-xs sm:text-sm">
                <p className="font-semibold text-forest">
                  {t.modules.investigations.summaryTitle}
                </p>
                <p className="text-charcoal/85 mt-1">{correlation.summary}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive mb-2">
                  {t.modules.investigations.findingsTitle}
                </p>
                {correlation.findings.length === 0 ? (
                  <p className="text-xs text-olive">
                    {t.modules.investigations.noFindings}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {correlation.findings.map((f) => (
                      <li
                        key={f.finding_id}
                        className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs sm:text-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-charcoal">{f.title}</span>
                          <Badge tone={f.category === "contradiction" ? "orange" : "neutral"}>
                            {f.category}
                          </Badge>
                        </div>
                        <p className="text-charcoal/80 mt-1">{f.explanation}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive mb-2">
                  {t.modules.investigations.relationshipsTitle}
                </p>
                {correlation.relationships.length === 0 ? (
                  <p className="text-xs text-olive">
                    {t.modules.investigations.noRelationships}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {correlation.relationships.map((r, i) => (
                      <li
                        key={i}
                        className="rounded-[10px] bg-burnt/5 p-3 border border-burnt/25 text-xs"
                      >
                        <span className="font-semibold text-burnt uppercase">
                          {r.relationship_type}
                        </span>
                        : {r.explanation}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive mb-1.5">
                  {t.modules.investigations.recommendationsTitle}
                </p>
                <ul className="list-disc pl-5 text-xs sm:text-sm text-charcoal/85 space-y-1">
                  {correlation.recommended_actions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
