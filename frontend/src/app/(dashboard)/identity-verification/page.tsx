"use client";

import React, { useState } from "react";
import { ModulePageShell } from "@/components/dashboard/ModulePageShell";
import { CaseSelector } from "@/components/dashboard/CaseSelector";
import { Input } from "@/components/ui/FormControls";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, ErrorState } from "@/components/ui/StateViews";
import { verifyIdentityApi, type IdentityVerificationResponse } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function IdentityVerificationPage() {
  const { t, language } = useTranslation();
  const [orgName, setOrgName] = useState("");
  const [repName, setRepName] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [caseId, setCaseId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IdentityVerificationResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!orgName.trim()) {
      setError(t.modules.identityVerification.errorEmpty);
      return;
    }

    setLoading(true);
    try {
      const res = await verifyIdentityApi({
        organisationName: orgName.trim(),
        representativeName: repName.trim(),
        website: website.trim(),
        email: email.trim(),
        phone: phone.trim(),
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
      title={t.modules.identityVerification.title}
      eyebrow={t.modules.identityVerification.eyebrow}
      description={t.modules.identityVerification.description}
      statusLabel={t.moduleStatus.ready}
      statusTone="sage"
      instructions={t.modules.identityVerification.instructions}
      resultsSlot={
        error ? (
          <ErrorState description={error} />
        ) : result ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <span className="text-xs font-semibold text-olive">
                {t.modules.identityVerification.classificationLabel}
              </span>
              <Badge
                tone={
                  result.classification === "verified"
                    ? "sage"
                    : result.classification === "unable_to_verify"
                    ? "neutral"
                    : "orange"
                }
              >
                {t.modules.identityVerification.classifications[result.classification]}
              </Badge>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm">
              {result.findings.map((f, i) => (
                <li
                  key={i}
                  className="rounded-[10px] bg-ivory p-3 border border-border-subtle text-charcoal/85"
                >
                  {f}
                </li>
              ))}
            </ul>

            <div className="text-xs text-olive space-y-1">
              {result.source_reference && (
                <p>
                  <strong>{t.modules.identityVerification.sourceLabel}:</strong>{" "}
                  <a
                    href={result.source_reference}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-forest underline"
                  >
                    {result.source_reference}
                  </a>
                </p>
              )}
              <p>
                <strong>{t.modules.identityVerification.verifiedAtLabel}:</strong>{" "}
                {new Date(result.verified_at).toLocaleString()}
              </p>
            </div>
          </div>
        ) : (
          <EmptyState
            title={t.modules.identityVerification.emptyTitle}
            description={t.modules.identityVerification.emptyDesc}
          />
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="identity-org"
            label={t.modules.identityVerification.orgLabel}
            placeholder={t.modules.identityVerification.orgPlaceholder}
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            required
          />
          <Input
            id="identity-rep"
            label={t.modules.identityVerification.repLabel}
            placeholder={t.modules.identityVerification.repPlaceholder}
            value={repName}
            onChange={(e) => setRepName(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="identity-website"
            label={t.modules.identityVerification.webLabel}
            type="url"
            placeholder="https://..."
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <Input
            id="identity-email"
            label={t.modules.identityVerification.emailLabel}
            type="email"
            placeholder="hr@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Input
          id="identity-phone"
          label={t.modules.identityVerification.phoneLabel}
          type="tel"
          placeholder="+91 ..."
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <CaseSelector id="id-case-select" value={caseId} onChange={setCaseId} />
        <Button type="submit" variant="primary" size="md" disabled={loading}>
          {t.modules.identityVerification.submitBtn}
        </Button>
      </form>
    </ModulePageShell>
  );
}
