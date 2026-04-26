import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";

const PENDING_LOGIN_KEY = "qatra.pendingLogin";

export function LoginPage() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [identifier, setIdentifier] = useState("");
  const [mode, setMode] = useState<"phone" | "email">("phone");

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const value = identifier.trim();
    if (!value) {
      toast.error(
        language === "uz"
          ? "Telefon yoki email kiriting"
          : language === "ru"
            ? "Введите телефон или email"
            : "Enter phone or email",
      );
      return;
    }
    const emailOrPhone = mode === "phone" ? formatPhone(value) : value;
    sessionStorage.setItem(
      PENDING_LOGIN_KEY,
      JSON.stringify({ emailOrPhone, mode }),
    );
    navigate("/otp");
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-cream-50 p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="neural-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <circle cx="50" cy="50" r="2" fill="#DBEAFE" />
                <line x1="50" y1="50" x2="100" y2="0" stroke="#DBEAFE" strokeWidth="1" />
                <line x1="50" y1="50" x2="100" y2="100" stroke="#DBEAFE" strokeWidth="1" />
                <line x1="50" y1="50" x2="0" y2="100" stroke="#DBEAFE" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#neural-pattern)" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-blue-600 rounded-[10px] flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="text-4xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>Erply</span>
          </div>

          <div className="space-y-6 max-w-md">
            {language === "uz" && (
              <p className="text-2xl text-navy-700 leading-relaxed">
                O'rta va kichik tekstil ishlab chiqaruvchilar uchun AI yordamida raqamli miya
              </p>
            )}
            {language === "ru" && (
              <p className="text-2xl text-navy-700 leading-relaxed">
                Цифровой мозг с искусственным интеллектом для средних и малых текстильных производителей
              </p>
            )}
            {language === "en" && (
              <p className="text-2xl text-navy-700 leading-relaxed">
                The Digital Brain for mid-sized textile manufacturers, powered by AI
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 flex gap-8 text-sm text-text-secondary">
          <div className="flex items-center gap-2">
            <span>150+ fabrika</span>
          </div>
          <div className="flex items-center gap-2">
            <span>SQB hamkori</span>
          </div>
          <div className="flex items-center gap-2">
            <span>ISO 27001</span>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-[440px]">
          <Card className="shadow-[0_20px_25px_-5px_rgba(11,31,58,0.08),0_8px_10px_-6px_rgba(11,31,58,0.08)] p-12">
            <form onSubmit={handleContinue} className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
                  {t("login.title")}
                </h2>
                <p className="text-text-secondary">
                  {t("login.subtitle")}
                </p>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-1 bg-cream-50 p-1 rounded-[8px] w-fit">
                {(["phone", "email"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3 py-1 rounded-[6px] text-xs font-semibold transition-all ${
                      mode === m
                        ? "bg-card text-navy-900 shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]"
                        : "text-text-secondary hover:text-navy-900"
                    }`}
                  >
                    {m === "phone"
                      ? language === "ru"
                        ? "Телефон"
                        : "Phone"
                      : "Email"}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label htmlFor="identifier" className="block text-sm font-medium text-navy-900">
                  {mode === "phone"
                    ? language === "uz"
                      ? "Telefon raqam"
                      : language === "ru"
                        ? "Телефон"
                        : "Phone number"
                    : "Email"}
                </label>
                {mode === "phone" ? (
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary flex items-center gap-2">
                      <span className="text-navy-900 font-medium">+998</span>
                      <div className="w-px h-4 bg-border-default"></div>
                    </div>
                    <Input
                      id="identifier"
                      type="tel"
                      placeholder="90 123 45 67"
                      className="pl-20"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <Input
                    id="identifier"
                    type="email"
                    placeholder="user@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                )}
              </div>

              <Button type="submit" className="w-full" size="lg">
                {t("login.continue")}
              </Button>

              <p className="text-center text-sm text-text-secondary">
                <button
                  type="button"
                  className="text-blue-600 hover:underline"
                  onClick={() => navigate("/register")}
                >
                  {t("login.new")}
                </button>
              </p>
            </form>
          </Card>

          {/* Language switcher */}
          <div className="mt-6 flex justify-center gap-2">
            {(["uz", "ru", "en"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1.5 rounded-[6px] text-sm font-medium transition-all ${
                  language === lang
                    ? "bg-blue-600 text-white"
                    : "bg-card text-text-secondary hover:bg-cream-100 border border-border-default"
                }`}
              >
                {lang === "uz" ? "O'Z" : lang === "ru" ? "РУ" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("998")) return `+${digits}`;
  return `+998${digits}`;
}

export { PENDING_LOGIN_KEY };
