"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  Building2,
  CheckCircle2,
  IndianRupee,
  Link2,
  MessageSquareWarning,
  Network,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, RiskBadge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useTranslation } from "@/i18n/useTranslation";

export function LandingContent() {
  const { t } = useTranslation();
  const headlineWords = t.landing.heroHeadline.split(" ");

  const modules = [
    {
      id: "url",
      href: "/url-scanner",
      Icon: Link2,
      name: t.modules.urlScanner.title,
      desc: t.modules.urlScanner.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "msg",
      href: "/message-analyzer",
      Icon: MessageSquareWarning,
      name: t.modules.messageAnalyzer.title,
      desc: t.modules.messageAnalyzer.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "pay",
      href: "/payment-analyzer",
      Icon: IndianRupee,
      name: t.modules.paymentAnalyzer.title,
      desc: t.modules.paymentAnalyzer.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "aud",
      href: "/audio-analysis",
      Icon: AudioLines,
      name: t.modules.audioAnalysis.title,
      desc: t.modules.audioAnalysis.description,
      badge: t.moduleStatus.modelPending,
      tone: "orange" as const,
    },
    {
      id: "id",
      href: "/identity-verification",
      Icon: Building2,
      name: t.modules.identityVerification.title,
      desc: t.modules.identityVerification.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
    {
      id: "inv",
      href: "/investigations",
      Icon: Network,
      name: t.modules.investigations.title,
      desc: t.modules.investigations.description,
      badge: t.moduleStatus.ready,
      tone: "sage" as const,
    },
  ];

  const safetyIcons = [ShieldAlert, CheckCircle2, Link2, PhoneCall];

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 sm:pt-18 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge tone="sage">{t.landing.heroEyebrow}</Badge>

            <h1 className="text-3xl sm:text-5xl font-semibold text-charcoal leading-[1.15] tracking-tight">
              {headlineWords.map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.045,
                    ease: "easeOut",
                  }}
                  className="inline-block mr-[0.26em]"
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32, ease: "easeOut" }}
              className="text-base sm:text-lg text-charcoal/80 max-w-xl leading-relaxed"
            >
              {t.landing.heroSubtext}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.42, ease: "easeOut" }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <LinkButton href="/dashboard" variant="primary" size="lg">
                {t.landing.primaryCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/how-it-works" variant="outline" size="lg">
                {t.landing.secondaryCta}
              </LinkButton>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <Card tone="white" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-olive">
                    {t.landing.demoEyebrow}
                  </p>
                  <p className="text-sm font-semibold text-charcoal mt-0.5">
                    {t.landing.demoTitle}
                  </p>
                </div>
                <RiskBadge level="suspicious" labelOverride={t.landing.demoBadge} />
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                  <p className="font-medium text-charcoal">{t.landing.demoStep1Title}</p>
                  <p className="text-charcoal/75 mt-0.5">{t.landing.demoStep1Body}</p>
                </div>
                <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                  <p className="font-medium text-charcoal">{t.landing.demoStep2Title}</p>
                  <p className="text-charcoal/75 mt-0.5">{t.landing.demoStep2Body}</p>
                </div>
                <div className="rounded-[10px] bg-ivory p-3 border border-border-subtle">
                  <p className="font-medium text-charcoal">{t.landing.demoStep3Title}</p>
                  <p className="text-charcoal/75 mt-0.5">{t.landing.demoStep3Body}</p>
                </div>
              </div>

              <div className="rounded-[10px] bg-sage/60 p-3.5 border border-border-subtle">
                <p className="text-xs font-semibold text-forest">
                  {t.landing.demoConclusionTitle}
                </p>
                <p className="text-xs text-charcoal/80 mt-1 leading-relaxed">
                  {t.landing.demoConclusionBody}
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-border-subtle bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow={t.landing.workflowEyebrow}
            title={t.landing.workflowHeading}
            description={t.landing.workflowSubheading}
          />

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {t.landing.workflowStages.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: "easeOut" }}
              >
                <Card tone="ivory" padding="md" className="h-full flex flex-col">
                  <span className="text-xs font-semibold text-burnt tracking-widest">
                    {stage.step}
                  </span>
                  <h3 className="text-base font-semibold text-charcoal mt-2">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal/75 mt-2 leading-relaxed">
                    {stage.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-20">
        <SectionHeading
          eyebrow={t.landing.modulesEyebrow}
          title={t.landing.modulesHeading}
          description={t.landing.modulesSubheading}
        />

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod, idx) => (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: "easeOut" }}
            >
              <Card
                tone="white"
                hoverLift
                padding="md"
                className="h-full flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-[10px] bg-sage/75 flex items-center justify-center text-forest">
                      <mod.Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </div>
                    <Badge tone={mod.tone}>{mod.badge}</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-charcoal">{mod.name}</h3>
                  <p className="text-sm text-charcoal/75 mt-1.5 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <LinkButton href={mod.href} variant="outline" size="sm" className="w-fit">
                  {t.common.openModule}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </LinkButton>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-t border-border-subtle bg-sage/45 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <SectionHeading
                eyebrow={t.landing.safetyEyebrow}
                title={t.landing.safetyHeading}
                description={t.landing.safetySubheading}
              />
              <div className="pt-2">
                <LinkButton href="/safety" variant="primary" size="md">
                  {t.landing.safetyCta}
                </LinkButton>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {t.landing.safetyCards.map((item, idx) => {
                const Icon = safetyIcons[idx % safetyIcons.length];
                return (
                  <Card key={item.title} tone="white" padding="md">
                    <Icon className="w-5 h-5 text-forest mb-2.5" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-charcoal">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-charcoal/75 mt-1.5 leading-relaxed">
                      {item.body}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
