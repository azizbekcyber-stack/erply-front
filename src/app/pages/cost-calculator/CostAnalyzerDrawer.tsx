import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles, X, RotateCcw } from "lucide-react";
import { cn } from "../../../lib/utils";
import { ChatMessages } from "../ai-workspace/ChatMessages";
import { ChatComposer } from "../ai-workspace/ChatComposer";
import { newId } from "../ai-workspace/chatReducer";
import type { ChatMessage } from "../ai-workspace/chat-types";
import { streamAnalysis, type AnalyzeContext } from "./analyzerService";

interface CostAnalyzerDrawerProps {
  open: boolean;
  onClose: () => void;
  context: AnalyzeContext;
}

export function CostAnalyzerDrawer({
  open,
  onClose,
  context,
}: CostAnalyzerDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const autoRunDone = useRef(false);

  // Lock body scroll while open
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  // Esc closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !streaming) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, streaming, onClose]);

  /**
   * Run an assistant turn. If `userText` is provided we append a user message
   * first; otherwise we generate an unprompted analysis from the current
   * context (used for the auto-run on first open).
   */
  const runAssistant = useCallback(
    async (userText?: string) => {
      let working: ChatMessage[];
      if (userText) {
        const userMsg: ChatMessage = {
          id: newId(),
          role: "user",
          content: userText,
          createdAt: Date.now(),
        };
        working = [...messages, userMsg];
        setMessages(working);
      } else {
        working = messages;
      }

      const assistantId = newId();
      const placeholder: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
        streaming: true,
      };
      setMessages((prev) => [...prev, placeholder]);

      const controller = new AbortController();
      abortRef.current = controller;
      setStreaming(true);

      try {
        for await (const tok of streamAnalysis(context, working, {
          signal: controller.signal,
        })) {
          if (controller.signal.aborted) break;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + tok } : m,
            ),
          );
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  aborted: controller.signal.aborted,
                }
              : m,
          ),
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, streaming: false, aborted: true }
              : m,
          ),
        );
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [context, messages],
  );

  // Auto-run an initial analysis the first time the drawer opens.
  useEffect(() => {
    if (!open || autoRunDone.current) return;
    autoRunDone.current = true;
    void runAssistant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSend = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || streaming) return;
    setInput("");
    void runAssistant(text);
  };

  const handleStop = () => abortRef.current?.abort();

  const handleRegenerate = () => {
    if (streaming) return;
    // Drop the last assistant message and re-run from the prior user message
    // (or, if none, re-run the unprompted analysis).
    setMessages((prev) => {
      const idx = lastAssistantIndex(prev);
      return idx < 0 ? prev : prev.slice(0, idx);
    });
    // Defer to next tick so state has settled before re-running
    setTimeout(() => void runAssistant(), 0);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    autoRunDone.current = false;
    setMessages([]);
    setInput("");
    // Trigger a fresh auto-run with the latest context
    setTimeout(() => {
      autoRunDone.current = true;
      void runAssistant();
    }, 0);
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-[rgba(11,31,58,0.4)] backdrop-blur-[4px] transition-opacity duration-300"
          style={{ zIndex: 50 }}
          onClick={() => !streaming && onClose()}
        />
      )}

      {/* Drawer */}
      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-full sm:w-[480px] bg-card",
          "shadow-[0_20px_25px_-5px_rgba(11,31,58,0.08),0_8px_10px_-6px_rgba(11,31,58,0.08)]",
          "flex flex-col transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
        style={{ zIndex: 60 }}
      >
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-border-default">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 bg-ai-purple-100 rounded-full flex items-center justify-center">
              <div className="w-5 h-5 bg-ai-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-navy-900 truncate">
                AI Tannarx tahlilchisi
              </h2>
              <p className="text-[11px] text-text-tertiary truncate">
                {context.product.name?.trim() || "Mahsulot"} ·{" "}
                {context.totals.totalCost > 0
                  ? `Jami ${formatShort(context.totals.totalCost)} so'm`
                  : "Ma'lumot yo'q"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              disabled={streaming}
              className="p-2 rounded-[8px] hover:bg-cream-50 text-text-tertiary hover:text-navy-900 transition-colors disabled:opacity-40"
              aria-label="Qayta tahlil qilish"
              title="Qayta tahlil qilish"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              disabled={streaming}
              className="p-2 rounded-[8px] hover:bg-cream-50 text-text-tertiary hover:text-navy-900 transition-colors disabled:opacity-40"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Messages */}
        {messages.length === 0 && !streaming ? (
          <div className="flex-1 overflow-y-auto p-6 text-center text-sm text-text-tertiary">
            AI sizning hozirgi tannarx ma'lumotlaringizni tahlil qilmoqda…
          </div>
        ) : (
          <ChatMessages
            messages={messages}
            streaming={streaming}
            onRegenerate={handleRegenerate}
          />
        )}

        {/* Composer */}
        <ChatComposer
          value={input}
          onChange={setInput}
          onSend={() => handleSend()}
          onStop={handleStop}
          streaming={streaming}
        />
      </aside>
    </>
  );
}

function lastAssistantIndex(messages: ChatMessage[]): number {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") return i;
  }
  return -1;
}

function formatShort(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return n.toFixed(0);
}
