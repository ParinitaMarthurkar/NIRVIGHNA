"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/StateViews";
import { LinkButton } from "@/components/ui/Button";
import { deleteEvidenceApi, listEvidenceApi, type EvidenceRecord } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export default function EvidenceVaultPage() {
  const { t } = useTranslation();
  const [items, setItems] = useState<EvidenceRecord[]>([]);

  const load = () => {
    listEvidenceApi()
      .then((res) => setItems(res.evidence))
      .catch(() => setItems([]));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteEvidenceApi(id);
      load();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.dashboard, href: "/dashboard" },
          { label: t.modules.evidenceVault.title },
        ]}
      />

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
          {t.modules.evidenceVault.eyebrow}
        </p>
        <h2 className="text-2xl font-semibold text-charcoal mt-1">
          {t.modules.evidenceVault.title}
        </h2>
        <p className="text-sm text-charcoal/80 mt-1.5 max-w-2xl">
          {t.modules.evidenceVault.description}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={t.modules.evidenceVault.emptyTitle}
          description={t.modules.evidenceVault.emptyDesc}
          action={
            <LinkButton href="/dashboard" variant="outline" size="sm">
              {t.common.backToDashboard}
            </LinkButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((ev) => (
            <Card key={ev.id} tone="white" padding="md" className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone="sage">{ev.evidence_type}</Badge>
                  <span className="text-xs text-olive">
                    {new Date(ev.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-charcoal break-all">
                  {ev.original_content || ev.original_filename || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                aria-label={t.common.delete}
                className="p-2 rounded-[8px] border border-border-subtle hover:bg-ivory text-olive hover:text-risk-high cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
