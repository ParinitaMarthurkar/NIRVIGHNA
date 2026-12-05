"use client";

import React, { useEffect, useState } from "react";
import { Select } from "@/components/ui/FormControls";
import { listCasesApi, type CaseRecord } from "@/services/api";
import { useTranslation } from "@/i18n/useTranslation";

export function CaseSelector({
  id = "case-selector",
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (caseId: string) => void;
}) {
  const { t } = useTranslation();
  const [cases, setCases] = useState<CaseRecord[]>([]);

  useEffect(() => {
    listCasesApi()
      .then((res) => setCases(res.cases))
      .catch(() => setCases([]));
  }, []);

  return (
    <Select
      id={id}
      label={t.common.selectCaseOptional}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={[
        { value: "", label: t.common.noCaseLinked },
        ...cases.map((c) => ({
          value: c.id,
          label: `${c.case_ref} — ${c.title}`,
        })),
      ]}
    />
  );
}
