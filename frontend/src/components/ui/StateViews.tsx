import React from "react";
import { AlertTriangle, Inbox, Info, Loader2 } from "lucide-react";

export function LoadingState({
  title = "Preparing request",
  description = "Checking backend availability and validating input.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[12px] border border-border-subtle bg-ivory/70 p-6 flex items-start gap-3"
    >
      <Loader2 className="w-5 h-5 text-forest animate-spin shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium text-charcoal">{title}</p>
        <p className="text-xs text-olive mt-1">{description}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[12px] border border-border-subtle bg-ivory/60 p-8 text-center">
      <div className="w-10 h-10 rounded-full bg-sage/70 flex items-center justify-center mx-auto mb-3">
        <Inbox className="w-5 h-5 text-forest" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-charcoal">{title}</h3>
      <p className="text-xs sm:text-sm text-olive max-w-md mx-auto mt-1.5">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to complete action",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[12px] border border-risk-high/30 bg-risk-high/5 p-5 flex items-start gap-3"
    >
      <AlertTriangle className="w-5 h-5 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-charcoal">{title}</p>
        <p className="text-xs sm:text-sm text-charcoal/80 mt-1">{description}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 text-xs font-medium text-forest underline underline-offset-4 cursor-pointer"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function PendingIntegrationNotice({
  moduleName,
  details,
}: {
  moduleName: string;
  details: string;
}) {
  return (
    <div className="rounded-[12px] border border-border-subtle bg-sage/55 p-4 flex items-start gap-3">
      <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-forest">
          {moduleName} · Integration Pending
        </p>
        <p className="text-xs sm:text-sm text-charcoal/85 mt-1">{details}</p>
      </div>
    </div>
  );
}
