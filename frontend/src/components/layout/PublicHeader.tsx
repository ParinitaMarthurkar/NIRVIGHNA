"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LinkButton } from "@/components/ui/Button";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { PUBLIC_NAV_ITEMS } from "@/config/navigation";
import { useTranslation } from "@/i18n/useTranslation";

export function PublicHeader() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-ivory/95 backdrop-blur-xs">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <BrandLogo href="/" animateEntrance />

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors ${
                  active
                    ? "text-forest font-semibold"
                    : "text-charcoal/75 hover:text-charcoal"
                }`}
              >
                {t.nav[item.labelKey]}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSelector compact />
          <LinkButton href="/login" variant="ghost" size="sm">
            {t.nav.login}
          </LinkButton>
          <LinkButton href="/dashboard" variant="primary" size="sm">
            {t.nav.getStarted}
          </LinkButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-[8px] border border-border-subtle bg-surface text-charcoal cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border-subtle bg-surface px-4 py-4 space-y-3">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-2">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-[8px] text-sm ${
                    active
                      ? "bg-sage text-forest font-semibold"
                      : "text-charcoal hover:bg-ivory"
                  }`}
                >
                  {t.nav[item.labelKey]}
                </Link>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-border-subtle flex items-center justify-between gap-3">
            <LanguageSelector compact />
            <div className="flex items-center gap-2">
              <LinkButton
                href="/login"
                variant="outline"
                size="sm"
                onClick={() => setMobileOpen(false)}
              >
                {t.nav.login}
              </LinkButton>
              <LinkButton
                href="/dashboard"
                variant="primary"
                size="sm"
                onClick={() => setMobileOpen(false)}
              >
                {t.nav.getStarted}
              </LinkButton>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
