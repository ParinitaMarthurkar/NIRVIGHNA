"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import type { LanguageCode } from "@/types/nirvighna";
import { DEFAULT_LANGUAGE, type TranslationSchema } from "@/i18n/config";
import { en } from "@/i18n/dictionaries/en";
import { hi } from "@/i18n/dictionaries/hi";
import { kn } from "@/i18n/dictionaries/kn";

const DICTIONARIES: Record<LanguageCode, TranslationSchema> = {
  en,
  hi,
  kn,
};

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationSchema;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("nirvighna_lang");
      if (saved === "en" || saved === "hi" || saved === "kn") {
        return saved;
      }
    }
    return DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("nirvighna_lang", lang);
    }
  };

  const t = DICTIONARIES[language];

  return (
    <MotionConfig reducedMotion="user">
      <LanguageContext.Provider value={{ language, setLanguage, t }}>
        {children}
      </LanguageContext.Provider>
    </MotionConfig>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within AppProviders");
  }
  return ctx;
}
