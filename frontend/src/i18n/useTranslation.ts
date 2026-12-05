"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function useTranslation() {
  return useLanguage();
}
