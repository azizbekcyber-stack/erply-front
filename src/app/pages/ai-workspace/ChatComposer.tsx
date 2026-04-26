import { useEffect, useRef } from "react";
import { Send, Square } from "lucide-react";
import { Button } from "../../components/ui/Button";

interface ChatComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  disabled?: boolean;
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  disabled,
}: ChatComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Auto-grow up to a max height
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!streaming && value.trim()) onSend();
    }
  };

  return (
    <div className="border-t border-border-default bg-card">
      <div className="max-w-3xl mx-auto px-6 py-4">
        <div className="flex items-end gap-2 bg-cream-50 border border-border-default rounded-[14px] p-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Erply AI ga savol bering... (Shift+Enter — yangi qator)"
            rows={1}
            disabled={disabled}
            className="flex-1 bg-transparent outline-none resize-none px-2 py-1.5 text-sm text-navy-900 placeholder:text-text-tertiary max-h-60"
          />
          {streaming ? (
            <Button variant="danger" size="sm" onClick={onStop} className="shrink-0">
              <Square className="w-4 h-4" /> To'xtatish
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={onSend}
              disabled={disabled || !value.trim()}
              className="shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          )}
        </div>
        <p className="mt-2 text-[11px] text-text-tertiary text-center">
          AI noto'g'ri ma'lumot berishi mumkin — muhim qarorlardan oldin tekshiring.
        </p>
      </div>
    </div>
  );
}
