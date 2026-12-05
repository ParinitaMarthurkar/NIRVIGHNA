"use client";

import React, { useState } from "react";
import { ModulePageShell } from "@/components/dashboard/ModulePageShell";
import { CaseSelector } from "@/components/dashboard/CaseSelector";
import { Select, Textarea } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { analyzeMessageApi, type MessageAnalysisResponse } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function MessageAnalyzerPage() {
  const { t, language } = useTranslation();
  const [channel, setChannel] = useState("whatsapp");
  const [messageText, setMessageText] = useState("");
  const [caseId, setCaseId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MessageAnalysisResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!messageText.trim()) {
      setError(t.modules.messageAnalyzer.errorEmpty);
      return;
    }

    setLoading(true);
    try {
      const res = await analyzeMessageApi(
        messageText.trim(),
        channel,
        language,
        caseId || undefined
      );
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
      title={t.modules.messageAnalyzer.title}
      eyebrow={t.modules.messageAnalyzer.eyebrow}
      description={t.modules.messageAnalyzer.description}
      statusLabel={t.moduleStatus.ready}
      statusTone="sage"
      instructions={t.modules.messageAnalyzer.instructions}
      resultsSlot={
        loading ? (
          <LoadingState
            title={t.modules.messageAnalyzer.loadingTitle}
            description={t.modules.messageAnalyzer.loadingDesc}
          />
        ) : error ? (
          <ErrorState description={error} />
        ) : result ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <span className="text-xs text-olive">{t.common.originalEvidencePreserved}</span>
              <RiskBadge level={result.risk_level} />
            </div>

            {result.gemini_notice && (
              <p className="text-xs text-olive rounded-[10px] bg-sage/45 p-3 border border-border-subtle">
                {result.gemini_notice}
              </p>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive">
                {t.modules.messageAnalyzer.entitiesTitle}
              </p>
              <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs space-y-1">
                <p>
                  <strong>URLs:</strong>{" "}
                  {result.entities.urls.length ? result.entities.urls.join(", ") : "—"}
                </p>
                <p>
                  <strong>UPI IDs:</strong>{" "}
                  {result.entities.upi_ids.length ? result.entities.upi_ids.join(", ") : "—"}
                </p>
                <p>
                  <strong>Phones:</strong>{" "}
                  {result.entities.phone_numbers.length
                    ? result.entities.phone_numbers.join(", ")
                    : "—"}
                </p>
              </div>
            </div>

            {result.deterministic_indicators.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-olive">
                  {t.modules.messageAnalyzer.indicatorsTitle}
                </p>
                <ul className="space-y-2">
                  {result.deterministic_indicators.map((ind) => (
                    <li
                      key={ind.code}
                      className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs sm:text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-charcoal">{ind.title}</span>
                        <Badge tone={ind.severity === "high" ? "orange" : "neutral"}>
                          {ind.severity}
                        </Badge>
                      </div>
                      <p className="text-charcoal/80 mt-1">{ind.explanation}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.ai_assessment && (
              <div className="space-y-2 rounded-[10px] bg-sage/40 p-4 border border-border-subtle text-xs sm:text-sm">
                <p className="font-semibold text-forest">{t.modules.messageAnalyzer.aiTitle}</p>
                <p>
                  <strong>{t.modules.messageAnalyzer.claimedIdentity}:</strong>{" "}
                  {result.ai_assessment.claimed_identity}
                </p>
                <p>
                  <strong>{t.modules.messageAnalyzer.requestedAction}:</strong>{" "}
                  {result.ai_assessment.requested_action}
                </p>
                <p>
                  <strong>{t.modules.messageAnalyzer.scamCategory}:</strong>{" "}
                  {result.ai_assessment.scam_category}
                </p>
                <p className="text-charcoal/85 leading-relaxed">
                  {result.ai_assessment.contextual_explanation}
                </p>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title={t.modules.messageAnalyzer.emptyTitle}
            description={t.modules.messageAnalyzer.emptyDesc}
          />
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Select
          id="message-channel"
          label={t.modules.messageAnalyzer.channelLabel}
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          options={[
            { value: "whatsapp", label: t.modules.messageAnalyzer.channels.whatsapp },
            { value: "sms", label: t.modules.messageAnalyzer.channels.sms },
            { value: "email", label: t.modules.messageAnalyzer.channels.email },
            { value: "other", label: t.modules.messageAnalyzer.channels.other },
          ]}
        />
        <Textarea
          id="message-content"
          label={t.modules.messageAnalyzer.inputLabel}
          placeholder={t.modules.messageAnalyzer.placeholder}
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          rows={6}
        />
        <CaseSelector id="msg-case-select" value={caseId} onChange={setCaseId} />
        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="md" disabled={loading}>
            {t.modules.messageAnalyzer.submitBtn}
          </Button>
          {messageText && (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => {
                setMessageText("");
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
