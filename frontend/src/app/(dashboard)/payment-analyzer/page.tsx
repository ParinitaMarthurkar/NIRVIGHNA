"use client";

import React, { useState } from "react";
import { ModulePageShell } from "@/components/dashboard/ModulePageShell";
import { CaseSelector } from "@/components/dashboard/CaseSelector";
import { Input, Textarea } from "@/components/ui/FormControls";
import { FileUploadArea } from "@/components/ui/FileUploadArea";
import { Button } from "@/components/ui/Button";
import { RiskBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { analyzePaymentApi, type PaymentAnalysisResponse } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function PaymentAnalyzerPage() {
  const { t, language } = useTranslation();
  const [upiId, setUpiId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentImage, setPaymentImage] = useState<File | null>(null);
  const [caseId, setCaseId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PaymentAnalysisResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!upiId.trim() && !instructions.trim() && !paymentImage) {
      setError(t.modules.paymentAnalyzer.errorEmpty);
      return;
    }

    setLoading(true);
    try {
      const res = await analyzePaymentApi({
        upiId: upiId.trim(),
        instructions: instructions.trim(),
        imageFile: paymentImage,
        language,
        caseId: caseId || undefined,
      });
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
      title={t.modules.paymentAnalyzer.title}
      eyebrow={t.modules.paymentAnalyzer.eyebrow}
      description={t.modules.paymentAnalyzer.description}
      statusLabel={t.moduleStatus.ready}
      statusTone="sage"
      instructions={t.modules.paymentAnalyzer.instructions}
      resultsSlot={
        loading ? (
          <LoadingState
            title={t.modules.paymentAnalyzer.loadingTitle}
            description={t.modules.paymentAnalyzer.loadingDesc}
          />
        ) : error ? (
          <ErrorState description={error} />
        ) : result ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <span className="text-xs text-olive">{t.common.originalEvidencePreserved}</span>
              <RiskBadge level={result.risk_level} />
            </div>

            {result.sensitive_credential_warning && (
              <ErrorState description={result.sensitive_credential_warning} />
            )}

            <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs space-y-1.5">
              <p>
                <strong>{t.modules.paymentAnalyzer.extractedUpis}:</strong>{" "}
                {result.extracted_upi_ids.length
                  ? result.extracted_upi_ids.join(", ")
                  : "—"}
              </p>
              {result.qr_decoded_payload && (
                <p className="break-all">
                  <strong>{t.modules.paymentAnalyzer.qrPayload}:</strong>{" "}
                  {result.qr_decoded_payload}
                </p>
              )}
            </div>

            {result.gemini_notice && (
              <p className="text-xs text-olive rounded-[10px] bg-sage/45 p-3 border border-border-subtle">
                {result.gemini_notice}
              </p>
            )}

            {result.ai_assessment && (
              <div className="rounded-[10px] bg-sage/40 p-4 border border-border-subtle text-xs sm:text-sm space-y-2">
                <p className="font-semibold text-forest">
                  {t.modules.paymentAnalyzer.aiExplanation}
                </p>
                <p className="text-charcoal/85">{result.ai_assessment.contextual_explanation}</p>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title={t.modules.paymentAnalyzer.emptyTitle}
            description={t.modules.paymentAnalyzer.emptyDesc}
          />
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="payment-upi-id"
          label={t.modules.paymentAnalyzer.upiLabel}
          type="text"
          placeholder={t.modules.paymentAnalyzer.upiPlaceholder}
          helperText={t.modules.paymentAnalyzer.upiHelper}
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
        />
        <Textarea
          id="payment-instructions"
          label={t.modules.paymentAnalyzer.instrLabel}
          placeholder={t.modules.paymentAnalyzer.instrPlaceholder}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={4}
        />
        <FileUploadArea
          id="payment-screenshot"
          label={t.modules.paymentAnalyzer.uploadLabel}
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          acceptedDescription={t.modules.paymentAnalyzer.uploadDesc}
          maxSizeMB={8}
          selectedFile={paymentImage}
          onFileSelect={setPaymentImage}
        />
        <CaseSelector id="pay-case-select" value={caseId} onChange={setCaseId} />
        <Button type="submit" variant="primary" size="md" disabled={loading}>
          {t.modules.paymentAnalyzer.submitBtn}
        </Button>
      </form>
    </ModulePageShell>
  );
}
