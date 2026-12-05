"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

interface CopyButtonProps {
  value: string;
  className?: string;
}

export function CopyButton({ value, className = "" }: CopyButtonProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? t.common.copied : t.common.copy}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-medium border border-border-subtle bg-surface hover:bg-ivory text-charcoal transition-colors cursor-pointer ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-risk-low" aria-hidden="true" />
          <span className="text-risk-low">{t.common.copied}</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-olive" aria-hidden="true" />
          <span>{t.common.copy}</span>
        </>
      )}
    </button>
  );
}
