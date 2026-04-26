import { useEffect, useState } from "react";
import { X, Send, Paperclip, Mic } from "lucide-react";
import { Button } from "./ui/Button";
import { cn } from "../../lib/utils";

interface AIDrawerProps {
  open: boolean;
  onClose: () => void;
}

const suggestedPrompts = [
  "Bu hafta CPU qancha?",
  "Eng foydali maxsulot?",
  "Kelgusi oy uchun prognoz",
  "Brak nima sababdan ko'paymoqda?"
];

const mockConversation = [
  {
    role: "user" as const,
    content: "Bu hafta CPU qancha?"
  },
  {
    role: "ai" as const,
    content: "Bu hafta CPU 850 000 so'm/dona bo'lib, o'tgan haftaga nisbatan 8% pasaydi. Bu yaxshi natija!"
  }
];

export function AIDrawer({ open, onClose }: AIDrawerProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(mockConversation);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  const handleSend = (prompt?: string) => {
    const message = prompt || input;
    if (!message.trim()) return;

    setMessages([...messages, { role: "user", content: message }]);
    setInput("");

    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: "ai",
        content: "Men sizning savolingizni tahlil qilyapman va javob tayyorlayapman..."
      }]);
    }, 500);
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-[rgba(11,31,58,0.4)] backdrop-blur-[4px] transition-opacity duration-300"
          style={{ zIndex: 40 }}
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-[420px] bg-card shadow-[0_20px_25px_-5px_rgba(11,31,58,0.08),0_8px_10px_-6px_rgba(11,31,58,0.08)]",
          "flex flex-col transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full"
        )}
        style={{ zIndex: 40 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-default">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ai-purple-100 rounded-full flex items-center justify-center">
              <div className="w-5 h-5 bg-ai-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✦</span>
              </div>
            </div>
            <h2 className="font-semibold text-navy-900">Erply AI</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-cream-50 rounded-[8px] transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-ai-purple-100 rounded-full flex items-center justify-center">
                <div className="w-10 h-10 bg-ai-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl">✦</span>
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-navy-900 mb-1">Savol bering</h3>
                <p className="text-sm text-text-secondary">
                  Men sizga fabrikangiz haqida har qanday savolga javob berishim mumkin
                </p>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex gap-3",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {message.role === "ai" && (
                <div className="w-8 h-8 bg-ai-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-5 h-5 bg-ai-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✦</span>
                  </div>
                </div>
              )}
              <div
                className={cn(
                  "max-w-[280px] px-4 py-2.5 rounded-[14px]",
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-ai-purple-50 text-navy-900"
                )}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
              </div>
              {message.role === "user" && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-sm">S</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Suggested prompts */}
        {messages.length === 0 && (
          <div className="px-4 pb-3 space-y-2">
            <p className="text-xs font-medium text-text-tertiary">Taklif qilingan savollar:</p>
            <div className="grid grid-cols-2 gap-2">
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleSend(prompt)}
                  className="text-left text-xs p-2.5 bg-cream-50 hover:bg-cream-100 text-navy-900 rounded-[8px] border border-border-default transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-border-default">
          <div className="flex gap-2">
            <button className="p-2 hover:bg-cream-50 rounded-[8px] transition-colors">
              <Paperclip className="w-5 h-5 text-text-secondary" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Savol yozing..."
              className="flex-1 px-4 py-2 bg-cream-50 border border-border-default rounded-[10px] text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
            />
            <button className="p-2 hover:bg-cream-50 rounded-[8px] transition-colors">
              <Mic className="w-5 h-5 text-text-secondary" />
            </button>
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              size="sm"
              className="px-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
