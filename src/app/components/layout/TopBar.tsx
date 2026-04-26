import { Bell, Sparkles, Search } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface TopBarProps {
  onAiClick: () => void;
}

export function TopBar({ onAiClick }: TopBarProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="h-14 bg-card border-b border-border-default flex items-center justify-between px-6">
      {/* Left - Command palette trigger */}
      <button className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] border border-border-default hover:bg-cream-50 transition-colors group">
        <Search className="w-4 h-4 text-text-tertiary group-hover:text-navy-900 transition-colors" />
        <span className="text-sm text-text-secondary">Qidirish...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs font-mono bg-cream-50 border border-border-default rounded">
          ⌘K
        </kbd>
      </button>

      {/* Right - Language, Notifications, AI, Avatar */}
      <div className="flex items-center gap-3">
        {/* Language switcher */}
        <div className="flex gap-1 bg-cream-50 p-1 rounded-[8px]">
          {(["uz", "ru", "en"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`
                px-2.5 py-1 rounded-[6px] text-xs font-semibold transition-all
                ${
                  language === lang
                    ? "bg-card text-navy-900 shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]"
                    : "text-text-secondary hover:text-navy-900"
                }
              `}
            >
              {lang === "uz" ? "O'Z" : lang === "ru" ? "РУ" : "EN"}
            </button>
          ))}
        </div>

        {/* Notification bell */}
        <button className="relative p-2 rounded-[10px] hover:bg-cream-50 transition-colors group">
          <Bell className="w-5 h-5 text-text-secondary group-hover:text-navy-900 transition-colors" />
          <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-600 rounded-full"></div>
        </button>

        {/* AI button */}
        <button
          onClick={onAiClick}
          className="p-2 rounded-full bg-ai-purple-600 hover:bg-ai-purple-700 transition-all shadow-[0_4px_6px_-1px_rgba(124,58,237,0.2)] hover:shadow-[0_10px_15px_-3px_rgba(124,58,237,0.3)] active:scale-95"
        >
          <Sparkles className="w-5 h-5 text-white" />
        </button>

        {/* Avatar */}
        <button className="flex items-center gap-2 p-1.5 pr-3 rounded-[10px] hover:bg-cream-50 transition-colors group">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">S</span>
          </div>
          <svg className="w-4 h-4 text-text-tertiary group-hover:text-navy-900 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
