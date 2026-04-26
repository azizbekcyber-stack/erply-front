import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { Card } from "./Card";
import { Button } from "./Button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Failed to load",
  message,
  onRetry,
  retryLabel = "Try again",
}: ErrorStateProps) {
  return (
    <Card className="border-danger-100 bg-danger-100/30">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-danger-100 text-danger-600 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-navy-900">{title}</div>
          {message && <div className="text-sm text-text-secondary mt-1">{message}</div>}
        </div>
        {onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  title?: string;
  message?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  title = "Nothing here yet",
  message,
  action,
}: EmptyStateProps) {
  return (
    <Card className="text-center py-12">
      <div className="w-12 h-12 mx-auto rounded-full bg-cream-100 text-text-tertiary flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <div className="text-sm font-semibold text-navy-900">{title}</div>
      {message && (
        <div className="text-sm text-text-tertiary mt-1 max-w-sm mx-auto">{message}</div>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <Card className="text-center py-12">
      <div className="flex items-center justify-center gap-2 text-text-tertiary">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">{label}</span>
      </div>
    </Card>
  );
}
