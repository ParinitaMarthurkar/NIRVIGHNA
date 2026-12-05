"use client";

import React, { useState } from "react";
import { ModulePageShell } from "@/components/dashboard/ModulePageShell";
import { CaseSelector } from "@/components/dashboard/CaseSelector";
import { Input } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { analyzeUrlApi, type UrlAnalysisResponse } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function UrlScannerPage() {
  const { t, language } = useTranslation();
  const [urlInput, setUrlInput] = useState("");
  const [caseId, setCaseId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UrlAnalysisResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError(t.modules.urlScanner.errorEmpty);
      return;
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError(t.modules.urlScanner.errorProtocol);
        return;
      }
    } catch {
      setError(t.modules.urlScanner.errorInvalid);
      return;
    }

    setLoading(true);
    try {
      const res = await analyzeUrlApi(trimmed, language, caseId || undefined);
      setResult(res);
    } catch (err) {
      setError(
        `${t.common.backendErrorPrefix} ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModulePageShell
      title={t.modules.urlScanner.title}
      eyebrow={t.modules.urlScanner.eyebrow}
      description={t.modules.urlScanner.description}
      statusLabel={t.moduleStatus.ready}
      statusTone="sage"
      instructions={t.modules.urlScanner.instructions}
      resultsSlot={
        loading ? (
          <LoadingState
            title={t.modules.urlScanner.loadingTitle}
            description={t.modules.urlScanner.loadingDesc}
          />
        ) : error ? (
          <ErrorState description={error} />
        ) : result ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div className="text-xs text-olive">
                {t.common.originalEvidencePreserved}
              </div>
              <RiskBadge level={result.risk_level} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                <p className="text-olive">{t.modules.urlScanner.hostLabel}</p>
                <p className="font-semibold text-charcoal mt-0.5 break-all">{result.hostname}</p>
              </div>
              <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                <p className="text-olive">{t.modules.urlScanner.httpsLabel}</p>
                <p className="font-semibold text-charcoal mt-0.5">
                  {result.is_https ? "HTTPS" : "HTTP"}
                </p>
              </div>
              <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                <p className="text-olive">{t.modules.urlScanner.tlsLabel}</p>
                <p className="font-semibold text-charcoal mt-0.5 truncate">
                  {result.tls_checked ? result.tls_issuer ?? "OK" : "—"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive">
                {t.modules.urlScanner.indicatorsTitle}
              </p>
              {result.indicators.length === 0 ? (
                <p className="text-xs sm:text-sm text-charcoal/80">
                  {t.modules.urlScanner.noIndicators}
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.indicators.map((ind) => (
                    <li
                      key={ind.code}
                      className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs sm:text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-charcoal min-w-0 flex-1">
                          {ind.title}
                        </span>
                        <span className="shrink-0">
                          <Badge tone={ind.severity === "high" ? "orange" : "neutral"}>
                            {ind.severity}
                          </Badge>
                        </span>
                      </div>
                      <p className="text-charcoal/80 mt-1">{ind.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive">
                {t.modules.urlScanner.threatIntelTitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.threat_intel_checks.map((chk) => (
                  <div
                    key={chk.provider}
                    className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-charcoal">{chk.provider}</span>
                      <Badge tone="neutral">{chk.status}</Badge>
                    </div>
                    <p className="text-olive mt-1">{chk.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-olive border-t border-border-subtle pt-3">
              {result.disclaimer}
            </p>
          </div>
        ) : (
          <EmptyState
            title={t.modules.urlScanner.emptyTitle}
            description={t.modules.urlScanner.emptyDesc}
          />
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="url-scanner-input"
          label={t.modules.urlScanner.inputLabel}
          type="url"
          placeholder={t.modules.urlScanner.placeholder}
          helperText={t.modules.urlScanner.helper}
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          error={error ?? undefined}
          required
        />
        <CaseSelector id="url-case-select" value={caseId} onChange={setCaseId} />
        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="md" disabled={loading}>
            {t.modules.urlScanner.submitBtn}
          </Button>
          {urlInput && (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => {
                setUrlInput("");
                setError(null);
                setResult(null);
              }}
            >
              {t.common.clear}
            </Button>
          )}
        </div>
      </form>
    </ModulePageShell>
  );
}
