import { Sparkles } from "lucide-react";

const SUGGESTIONS = [
  "Bu hafta CPU qancha?",
  "Defekt darajasi nimaga oshmoqda?",
  "Eng foydali 5 ta SKU qaysilari?",
  "Kelgusi oy uchun ishlab chiqarish prognozi",
];

interface EmptyChatProps {
  onPick: (prompt: string) => void;
}

export function EmptyChat({ onPick }: EmptyChatProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-16 text-center space-y-6">
        <div className="mx-auto w-16 h-16 bg-ai-purple-100 rounded-full flex items-center justify-center">
          <div className="w-10 h-10 bg-ai-purple-600 rounded-full flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
            Erply AI bilan suhbat
          </h2>
          <p className="text-sm text-text-tertiary mt-2">
            Fabrika ma'lumotlari bo'yicha savol bering. Misol uchun:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onPick(s)}
              className="p-3 rounded-[10px] border border-border-default bg-card hover:bg-cream-50 hover:border-blue-600 transition-all text-sm text-navy-900"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
