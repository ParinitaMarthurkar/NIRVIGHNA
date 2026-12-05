"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  Bell,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderLock,
  IndianRupee,
  LayoutDashboard,
  Link2,
  Menu,
  MessageSquareWarning,
  Network,
  Scale,
  Settings,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { checkBackendHealth } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">(
    "checking"
  );

  useEffect(() => {
    const controller = new AbortController();
    checkBackendHealth(controller.signal)
      .then((res) => {
        setBackendStatus(res.status === "ok" ? "online" : "offline");
      })
      .catch(() => {
        setBackendStatus("offline");
      });
    return () => controller.abort();
  }, []);

  const sections = [
    {
      title: t.nav.sections.overview,
      items: [{ label: t.nav.items.dashboard, href: "/dashboard", Icon: LayoutDashboard }],
    },
    {
      title: t.nav.sections.analyse,
      items: [
        { label: t.nav.items.urlScanner, href: "/url-scanner", Icon: Link2 },
        { label: t.nav.items.messageAnalyzer, href: "/message-analyzer", Icon: MessageSquareWarning },
        { label: t.nav.items.paymentAnalyzer, href: "/payment-analyzer", Icon: IndianRupee },
        { label: t.nav.items.audioAnalysis, href: "/audio-analysis", Icon: AudioLines },
        { label: t.nav.items.identityVerification, href: "/identity-verification", Icon: Building2 },
      ],
    },
    {
      title: t.nav.sections.investigate,
      items: [
        { label: t.nav.items.investigations, href: "/investigations", Icon: Network },
        { label: t.nav.items.evidence, href: "/evidence", Icon: FolderLock },
        { label: t.nav.items.reports, href: "/reports", Icon: FileText },
        { label: t.nav.items.cases, href: "/cases", Icon: Briefcase },
      ],
    },
    {
      title: t.nav.sections.takeAction,
      items: [
        { label: t.nav.items.complaints, href: "/complaints", Icon: Scale },
        { label: t.nav.items.safety, href: "/safety", Icon: ShieldCheck },
      ],
    },
    {
      title: t.nav.sections.account,
      items: [
        { label: t.nav.items.profile, href: "/profile", Icon: User },
        { label: t.nav.items.settings, href: "/settings", Icon: Settings },
      ],
    },
  ];

  const currentTitle =
    sections.flatMap((s) => s.items).find((item) => item.href === pathname)?.label ??
    t.common.workspaceHeader;

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-border-subtle shrink-0">
        {!collapsed || isMobile ? (
          <BrandLogo href="/" size="sm" />
        ) : (
          <Link
            href="/"
            aria-label="NIRVIGHNA"
            className="mx-auto text-sm font-semibold text-forest tracking-widest"
          >
            N
          </Link>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="p-1.5 rounded-[8px] hover:bg-ivory text-charcoal cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-[8px] hover:bg-ivory text-olive hover:text-charcoal cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <nav aria-label="Dashboard Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            {(!collapsed || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-olive">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href;
                const Icon = item.Icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => isMobile && setMobileOpen(false)}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-sm transition-colors ${
                        active
                          ? "bg-forest text-surface font-medium"
                          : "text-charcoal/80 hover:bg-sage/60 hover:text-charcoal"
                      } ${collapsed && !isMobile ? "justify-center" : ""}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-border-subtle shrink-0">
        <div
          className={`rounded-[10px] bg-ivory px-2.5 py-2 text-xs flex items-center gap-2 ${
            collapsed && !isMobile ? "justify-center" : ""
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              backendStatus === "online"
                ? "bg-risk-low"
                : backendStatus === "offline"
                ? "bg-risk-unverified"
                : "bg-risk-suspicious"
            }`}
            aria-hidden="true"
          />
          {(!collapsed || isMobile) && (
            <span className="text-charcoal/80 truncate">
              {t.common.apiLabel}:{" "}
              {backendStatus === "online"
                ? t.common.apiOnline
                : backendStatus === "offline"
                ? t.common.apiOffline
                : t.common.apiChecking}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory text-charcoal">
      <aside
        className={`hidden lg:flex flex-col border-r border-border-subtle bg-surface transition-[width] duration-200 shrink-0 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-charcoal/35" />
          <aside className="relative z-10 w-68 max-w-[85vw] bg-surface border-r border-border-subtle h-full">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-border-subtle bg-surface/95 backdrop-blur-xs px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-[8px] border border-border-subtle bg-ivory text-charcoal cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.08em] text-olive leading-none">
                {t.common.workspaceHeader}
              </p>
              <h1 className="text-sm sm:text-base font-semibold text-charcoal truncate mt-0.5">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 relative">
            <LanguageSelector compact />

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={t.common.notifications}
                aria-expanded={notificationsOpen}
                className="p-2 rounded-[8px] border border-border-subtle bg-ivory hover:bg-sage/50 text-charcoal cursor-pointer"
              >
                <Bell className="w-4 h-4" />
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-[12px] border border-border-subtle bg-surface shadow-md p-4 z-40">
                  <p className="text-xs font-semibold text-charcoal mb-1">
                    {t.common.notifications}
                  </p>
                  <p className="text-xs text-olive">{t.common.noNotifications}</p>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotificationsOpen(false);
                }}
                aria-label={t.common.account}
                aria-expanded={profileOpen}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] border border-border-subtle bg-ivory hover:bg-sage/50 text-xs font-medium text-charcoal cursor-pointer"
              >
                <User className="w-4 h-4 text-forest" />
                <span className="hidden sm:inline">{t.common.account}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-[12px] border border-border-subtle bg-surface shadow-md p-1.5 z-40">
                  <Link
                    href="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-[8px] text-xs text-charcoal hover:bg-ivory"
                  >
                    {t.nav.items.profile}
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-[8px] text-xs text-charcoal hover:bg-ivory"
                  >
                    {t.nav.items.settings}
                  </Link>
                  <div className="my-1 border-t border-border-subtle" />
                  <Link
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-[8px] text-xs text-olive hover:bg-ivory hover:text-charcoal"
                  >
                    {t.common.publicHome}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
