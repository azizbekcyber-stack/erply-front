import { toast } from "sonner";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Bell, X } from "lucide-react";
import {
  ApiError,
  useDismissAlertMutation,
  type AlertDTO,
} from "../../../api";
import { formatDateTime } from "../../../lib/format";

interface AlertsPanelProps {
  alerts: AlertDTO[];
  loading?: boolean;
}

const TYPE_VARIANT: Record<string, "info" | "warning" | "danger" | "success"> = {
  INFO: "info",
  WARNING: "warning",
  DANGER: "danger",
  SUCCESS: "success",
};

export function AlertsPanel({ alerts, loading }: AlertsPanelProps) {
  const dismiss = useDismissAlertMutation();

  const handleDismiss = (alert: AlertDTO) => {
    dismiss.mutate(alert.id, {
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "Failed to dismiss"),
    });
  };

  return (
    <Card className="shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-navy-900" />
          <h3 className="text-lg font-bold text-navy-900">Active alerts</h3>
        </div>
        <Badge variant="default">{alerts.length}</Badge>
      </div>

      {loading && alerts.length === 0 ? (
        <div className="text-sm text-text-tertiary py-6 text-center">Loading…</div>
      ) : alerts.length === 0 ? (
        <div className="text-sm text-text-tertiary py-6 text-center">No active alerts.</div>
      ) : (
        <ul className="space-y-3">
          {alerts.map((a) => (
            <li
              key={a.id}
              className="flex items-start gap-3 p-3 rounded-[10px] border border-border-default"
            >
              <Badge variant={TYPE_VARIANT[a.type] ?? "default"} className="shrink-0">
                {a.type}
              </Badge>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-navy-900 truncate">{a.title}</div>
                  <button
                    onClick={() => handleDismiss(a)}
                    disabled={dismiss.isPending && dismiss.variables === a.id}
                    className="p-1 rounded-[6px] hover:bg-cream-50 text-text-tertiary hover:text-navy-900 transition-colors"
                    aria-label="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-sm text-text-secondary">{a.description}</div>
                <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-tertiary">
                  <span>
                    {a.metricName}: <span className="font-mono text-navy-900">{a.metricValue}</span>{" "}
                    <span className="text-text-tertiary">/ {a.thresholdValue}</span>
                  </span>
                  <span>{formatDateTime(a.createdAt)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
