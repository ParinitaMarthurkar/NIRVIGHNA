"use client";

import React from "react";
import type { RiskLevel } from "@/types/nirvighna";
import { useTranslation } from "@/i18n/useTranslation";

type BadgeTone = "neutral" | "sage" | "forest" | "orange";

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-ivory text-charcoal/80 border border-border-subtle",
  sage: "bg-sage text-forest border border-forest/15",
  forest: "bg-forest text-surface border border-forest",
  orange: "bg-burnt/10 text-burnt border border-burnt/25",
};

export function Badge({ children, tone = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const riskStyles: Record<RiskLevel, { colorClass: string; dotClass: string }> = {
  low: {
    colorClass: "text-risk-low bg-risk-low/10 border-risk-low/25",
    dotClass: "bg-risk-low",
  },
  suspicious: {
    colorClass: "text-risk-suspicious bg-risk-suspicious/10 border-risk-suspicious/25",
    dotClass: "bg-risk-suspicious",
  },
  high: {
    colorClass: "text-risk-high bg-risk-high/10 border-risk-high/25",
    dotClass: "bg-risk-high",
  },
  unverified: {
    colorClass: "text-risk-unverified bg-risk-unverified/10 border-risk-unverified/25",
    dotClass: "bg-risk-unverified",
  },
};

export function RiskBadge({
  level,
  labelOverride,
}: {
  level: RiskLevel;
  labelOverride?: string;
}) {
  const { t } = useTranslation();
  const cfg = riskStyles[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.colorClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} aria-hidden="true" />
      {labelOverride ?? t.risk[level]}
    </span>
  );
}
