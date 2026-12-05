"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useTranslation } from "@/i18n/useTranslation";

export function PublicFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border-subtle bg-surface mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo href="/" size="sm" showTagline />
            <p className="text-xs sm:text-sm text-charcoal/75 max-w-md leading-relaxed">
              {t.footer.description}
            </p>
            <p className="text-xs text-olive">{t.footer.helpline}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-olive mb-3">
              {t.footer.platformHeading}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-charcoal/80 hover:text-forest">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-charcoal/80 hover:text-forest">
                  {t.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link href="/safety" className="text-charcoal/80 hover:text-forest">
                  {t.nav.safety}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-charcoal/80 hover:text-forest">
                  {t.nav.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-charcoal/80 hover:text-forest">
                  {t.nav.terms}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-olive mb-3">
              {t.footer.channelsHeading}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-charcoal/80 hover:text-forest"
                >
                  {t.footer.cyberPortal}
                </a>
              </li>
              <li>
                <span className="text-charcoal/80">{t.footer.helpline1930}</span>
              </li>
              <li>
                <a
                  href="https://consumerhelpline.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-charcoal/80 hover:text-forest"
                >
                  {t.footer.consumerPortal}
                </a>
              </li>
              <li>
                <a
                  href="https://cms.rbi.org.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-charcoal/80 hover:text-forest"
                >
                  {t.footer.rbiPortal}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-olive">
          <p>{t.footer.bottomLeft}</p>
          <p>{t.footer.bottomRight}</p>
        </div>
      </div>
    </footer>
  );
}
