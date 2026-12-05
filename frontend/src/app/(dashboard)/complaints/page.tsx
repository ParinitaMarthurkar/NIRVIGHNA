"use client";

import React, { useState } from "react";
import { ExternalLink, PhoneCall } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { CaseSelector } from "@/components/dashboard/CaseSelector";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { ErrorState } from "@/components/ui/StateViews";
import {
  createComplaintDraftApi,
  type ComplaintDraftResponse,
} from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function ComplaintsPage() {
  const { t, language } = useTranslation();
  const [category, setCategory] = useState("upi_financial");
  const [incidentDate, setIncidentDate] = useState("");
  const [summary, setSummary] = useState("");
  const [caseId, setCaseId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<ComplaintDraftResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDraft(null);
    if (!summary.trim()) {
      setError(t.modules.complaints.errorEmpty);
      return;
    }

    setLoading(true);
    try {
      const res = await createComplaintDraftApi({
        fraudCategory: category,
        incidentDate,
        summary: summary.trim(),
        caseId: caseId || undefined,
        language,
      });
      setDraft(res);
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
          { label: t.modules.complaints.title },
        ]}
      />

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
          {t.modules.complaints.eyebrow}
        </p>
        <h2 className="text-2xl font-semibold text-charcoal mt-1">
          {t.modules.complaints.title}
        </h2>
        <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl">
          {t.modules.complaints.description}
        </p>
      </div>

      <Card tone="sage" padding="md" className="flex items-start gap-3">
        <PhoneCall className="w-5 h-5 text-burnt shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-charcoal/90 leading-relaxed">
          {t.modules.complaints.urgentBanner}
        </p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card tone="white" padding="lg" className="lg:col-span-7 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Select
              id="complaint-category"
              label={t.modules.complaints.categoryLabel}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { value: "upi_financial", label: t.modules.complaints.categories.upi_financial },
                { value: "phishing", label: t.modules.complaints.categories.phishing },
                { value: "job_scam", label: t.modules.complaints.categories.job_scam },
                { value: "investment", label: t.modules.complaints.categories.investment },
                { value: "other", label: t.modules.complaints.categories.other },
              ]}
            />
            <Input
              id="complaint-date"
              label={t.modules.complaints.dateLabel}
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
            />
            <CaseSelector id="complaint-case-select" value={caseId} onChange={setCaseId} />
            <Textarea
              id="complaint-summary"
              label={t.modules.complaints.summaryLabel}
              placeholder={t.modules.complaints.summaryPlaceholder}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              error={error ?? undefined}
              rows={5}
              required
            />
            <Button type="submit" variant="primary" size="md" disabled={loading}>
              {t.modules.complaints.submitBtn}
            </Button>
          </form>

          {error && <ErrorState description={error} />}

          {draft && (
            <div className="space-y-3 pt-4 border-t border-border-subtle">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-charcoal">
                  {t.modules.complaints.draftTitle}
                </h3>
                <CopyButton value={draft.draft_text} />
              </div>
              <pre className="whitespace-pre-wrap rounded-[10px] bg-ivory p-4 border border-border-subtle text-xs sm:text-sm font-sans text-charcoal leading-relaxed">
                {draft.draft_text}
              </pre>
              <p className="text-xs text-olive">{draft.submission_note}</p>
            </div>
          )}
        </Card>

        <Card tone="white" padding="lg" className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-semibold text-charcoal">
            {t.modules.complaints.channelsTitle}
          </h3>
          <ul className="space-y-3">
            {t.safetyPage.channels.map((ch) => (
              <li
                key={ch.name}
                className="rounded-[10px] bg-ivory p-3 border border-border-subtle flex items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-medium text-charcoal">
                  {ch.name}
                </span>
                {ch.url && (
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline shrink-0"
                  >
                    {t.common.open}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
          <p className="text-xs text-olive leading-relaxed">
            {t.modules.complaints.channelsNote}
          </p>
        </Card>
      </div>
    </div>
  );
}
