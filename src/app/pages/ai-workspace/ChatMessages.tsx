import { Fragment, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Copy, RotateCcw, Sparkles, User } from "lucide-react";
import { cn } from "../../../lib/utils";
import type { ChatMessage } from "./chat-types";

interface ChatMessagesProps {
  messages: ChatMessage[];
  streaming: boolean;
  onRegenerate: () => void;
}

export function ChatMessages({ messages, streaming, onRegenerate }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new tokens
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const lastAssistantIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  })();

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
        {messages.map((m, i) => (
          <MessageRow
            key={m.id}
            message={m}
            canRegenerate={!streaming && i === lastAssistantIdx}
            onRegenerate={onRegenerate}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

interface MessageRowProps {
  message: ChatMessage;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

function MessageRow({ message, canRegenerate, onRegenerate }: MessageRowProps) {
  const isUser = message.role === "user";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      toast.success("Nusxalandi");
    } catch {
      toast.error("Nusxalab bo'lmadi");
    }
  };

  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <Avatar role={message.role} />

      <div className={cn("flex-1 min-w-0", isUser && "flex justify-end")}>
        <div
          className={cn(
            "inline-block max-w-[100%] rounded-[14px] px-4 py-3",
            isUser
              ? "bg-blue-600 text-white"
              : "bg-cream-50 border border-border-default text-navy-900",
          )}
        >
          <RenderContent text={message.content} />
          {message.streaming && <Cursor />}
          {message.aborted && (
            <div className="mt-2 text-xs italic opacity-70">— to'xtatildi —</div>
          )}
        </div>

        {!isUser && message.content.length > 0 && (
          <div className="flex items-center gap-2 mt-1.5 text-text-tertiary">
            <button
              onClick={copy}
              className="flex items-center gap-1 text-xs hover:text-navy-900 transition-colors"
            >
              <Copy className="w-3 h-3" /> Nusxalash
            </button>
            {canRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 text-xs hover:text-navy-900 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> Qayta urinish
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Avatar({ role }: { role: ChatMessage["role"] }) {
  if (role === "user") {
    return (
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
        <User className="w-4 h-4 text-white" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 bg-ai-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
      <div className="w-5 h-5 bg-ai-purple-600 rounded-full flex items-center justify-center">
        <Sparkles className="w-3 h-3 text-white" />
      </div>
    </div>
  );
}

function Cursor() {
  return (
    <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-current animate-pulse" />
  );
}

/**
 * Light markdown-ish renderer:
 * - Splits on triple-backtick code fences and renders them as <pre><code>
 * - Renders **bold** spans
 * - Preserves newlines via white-space
 *
 * Intentionally tiny — pulls in no markdown dep.
 */
function RenderContent({ text }: { text: string }) {
  const parts = text.split(/```([\s\S]*?)```/g);
  return (
    <div className="text-sm leading-relaxed">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <pre
            key={i}
            className="my-2 p-3 rounded-[10px] bg-navy-900/90 text-cream-50 text-xs overflow-x-auto"
          >
            <code>{part.replace(/^[a-zA-Z]+\n/, "")}</code>
          </pre>
        ) : (
          <span key={i} className="whitespace-pre-wrap">
            {renderInline(part)}
          </span>
        ),
      )}
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith("`") && seg.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1 py-0.5 rounded bg-cream-100 border border-border-default text-[0.85em] font-mono"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={i}>{seg}</Fragment>;
  });
}
