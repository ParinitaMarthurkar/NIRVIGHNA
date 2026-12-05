"use client";

import React, { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { RiskBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState } from "@/components/ui/StateViews";
import {
  generateReportApi,
  listCasesApi,
  type CaseRecord,
  type InvestigationReportResponse,
} from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function ReportsPage() {
  const { t, language } = useTranslation();
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState("");
  const [report, setReport] = useState<InvestigationReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listCasesApi()
      .then((res) => {
        setCases(res.cases);
        if (res.cases.length > 0) setSelectedCaseId(res.cases[0].id);
      })
      .catch(() => setCases([]));
  }, []);

  const handleGenerate = async () => {
    if (!selectedCaseId) return;
    setError(null);
    setLoading(true);
    try {
      const res = await generateReportApi(selectedCaseId, language);
      setReport(res);
    } catch (err) {
      setError(
        `${t.common.backendErrorPrefix} ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadMd = () => {
    if (!report) return;
    const blob = new Blob([report.markdown_export], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.case_ref}-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.reports.title },
        ]}
      />

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
          {t.modules.reports.eyebrow}
        </p>
        <h2 className="text-2xl font-semibold text-charcoal mt-1">
          {t.modules.reports.title}
        </h2>
        <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl">
          {t.modules.reports.description}
        </p>
      </div>

      <Card tone="sage" padding="md">
        <h3 className="text-sm font-semibold text-charcoal mb-2">
          {t.modules.reports.structureTitle}
        </h3>
        <ul className="space-y-1.5 text-xs sm:text-sm text-charcoal/85 list-disc pl-5">
          {t.modules.reports.structureItems.map((sec) => (
            <li key={sec}>{sec}</li>
          ))}
        </ul>
      </Card>

      <Card tone="white" padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <Select
              id="report-case-select"
              label={t.modules.reports.selectCaseLabel}
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              options={
                cases.length === 0
                  ? [{ value: "", label: t.modules.cases.emptyTitle }]
                  : cases.map((c) => ({
                      value: c.id,
                      label: `${c.case_ref} — ${c.title}`,
                    }))
              }
            />
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!selectedCaseId || loading}
            onClick={handleGenerate}
          >
            {t.modules.reports.generateBtn}
          </Button>
        </div>

        {error && <ErrorState description={error} />}

        {report ? (
          <div className="space-y-4 pt-4 border-t border-border-subtle">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-olive">{report.case_ref}</p>
                <h3 className="text-lg font-semibold text-charcoal">{report.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge level={report.overall_assessment} />
                <Button type="button" variant="outline" size="sm" onClick={handleDownloadMd}>
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.modules.reports.downloadMdBtn}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.modules.reports.printPdfBtn}
                </Button>
              </div>
            </div>

            <p className="text-sm text-charcoal/85">{report.summary}</p>

            <ul className="space-y-2">
              {report.findings.map((f) => (
                <li
                  key={f.finding_id}
                  className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs sm:text-sm"
                >
                  <p className="font-semibold text-charcoal">{f.title}</p>
                  <p className="text-charcoal/80 mt-0.5">{f.explanation}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyState
            title={t.modules.reports.emptyTitle}
            description={t.modules.reports.emptyDesc}
          />
        )}
      </Card>
    </div>
  );
}
