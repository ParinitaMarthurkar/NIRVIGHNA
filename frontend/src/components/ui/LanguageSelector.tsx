"use client";

import React from "react";
import { Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/i18n/config";
import { useTranslation } from "@/i18n/useTranslation";
import type { LanguageCode } from "@/types/nirvighna";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useTranslation();

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe className="w-4 h-4 text-olive shrink-0" aria-hidden="true" />
      <label htmlFor="nirvighna-language-select" className="sr-only">
        {t.common.selectLanguageLabel}
      </label>
      <select
        id="nirvighna-language-select"
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`rounded-[8px] border border-border-subtle bg-surface text-charcoal cursor-pointer focus:border-forest focus:outline-none ${
          compact ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-xs sm:text-sm"
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
