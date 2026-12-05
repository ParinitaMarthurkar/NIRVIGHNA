"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/FormControls";
import { Button, LinkButton } from "@/components/ui/Button";
import { PendingIntegrationNotice } from "@/components/ui/StateViews";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { useTranslation } from "@/i18n/useTranslation";

export default function SignupPage() {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError(t.auth.signupError);
      return;
    }
    setSubmittedNotice(true);
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo href="/" size="md" showTagline />
          <LanguageSelector compact />
        </div>

        <Card tone="white" padding="lg" className="space-y-5">
          <div>
            <h1 className="text-xl font-semibold text-charcoal">{t.auth.signupTitle}</h1>
            <p className="text-sm text-olive mt-1">{t.auth.signupSubtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              id="signup-name"
              label={t.auth.nameLabel}
              type="text"
              placeholder={t.auth.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="signup-email"
              label={t.auth.emailLabel}
              type="email"
              placeholder={t.auth.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              id="signup-password"
              label={t.auth.passwordLabel}
              type="password"
              placeholder={t.auth.passwordSignupPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p role="alert" className="text-xs text-risk-high">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="md" className="w-full">
              {t.auth.createAccountBtn}
            </Button>
          </form>

          {submittedNotice && (
            <PendingIntegrationNotice
              moduleName={t.auth.authPendingTitle}
              details={t.auth.authPendingBody}
            />
          )}

          <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-xs">
            <span className="text-olive">
              {t.auth.existingPrompt}{" "}
              <Link href="/login" className="text-forest font-medium hover:underline">
                {t.auth.signInLink}
              </Link>
            </span>
            <LinkButton href="/dashboard" variant="outline" size="sm">
              {t.auth.openWorkspace}
            </LinkButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
