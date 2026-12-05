"use client";

import React, { useState } from "react";
import { ModulePageShell } from "@/components/dashboard/ModulePageShell";
import { FileUploadArea } from "@/components/ui/FileUploadArea";
import { Button } from "@/components/ui/Button";
import {
  EmptyState,
  ErrorState,
  PendingIntegrationNotice,
} from "@/components/ui/StateViews";
import { analyzeAudioApi, type AudioAnalysisResponse } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function AudioAnalysisPage() {
  const { t, language } = useTranslation();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AudioAnalysisResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!audioFile) {
      setError(t.modules.audioAnalysis.errorEmpty);
      return;
    }
    setLoading(true);
    try {
      const res = await analyzeAudioApi(audioFile, language);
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
      title={t.modules.audioAnalysis.title}
      eyebrow={t.modules.audioAnalysis.eyebrow}
      description={t.modules.audioAnalysis.description}
      statusLabel={t.moduleStatus.modelPending}
      statusTone="orange"
      instructions={t.modules.audioAnalysis.instructions}
      resultsSlot={
        error ? (
          <ErrorState description={error} />
        ) : result ? (
          <div className="space-y-3">
            <PendingIntegrationNotice
              moduleName={t.modules.audioAnalysis.modelNoticeTitle}
              details={result.message}
            />
            <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-xs">
              <p className="font-semibold text-charcoal">
                {t.modules.audioAnalysis.limitationsLabel}
              </p>
              <p className="text-charcoal/80 mt-1">{result.limitations}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <PendingIntegrationNotice
              moduleName={t.modules.audioAnalysis.modelNoticeTitle}
              details={t.modules.audioAnalysis.modelNoticeBody}
            />
            <EmptyState
              title={t.modules.audioAnalysis.emptyTitle}
              description={t.modules.audioAnalysis.emptyDesc}
            />
          </div>
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FileUploadArea
          id="audio-upload"
          label={t.modules.audioAnalysis.uploadLabel}
          accept=".wav,.mp3,.m4a,.ogg,audio/*"
          acceptedDescription={t.modules.audioAnalysis.uploadDesc}
          maxSizeMB={25}
          selectedFile={audioFile}
          onFileSelect={(f) => {
            setAudioFile(f);
            setResult(null);
          }}
        />
        <Button type="submit" variant="primary" size="md" disabled={loading}>
          {t.modules.audioAnalysis.submitBtn}
        </Button>
      </form>
    </ModulePageShell>
  );
}
