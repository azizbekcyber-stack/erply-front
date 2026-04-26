import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../../api";
import { PENDING_LOGIN_KEY } from "./LoginPage";

interface PendingLogin {
  emailOrPhone: string;
  mode: "phone" | "email";
}

export function OTPPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { login } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState<PendingLogin | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const raw = sessionStorage.getItem(PENDING_LOGIN_KEY);
    if (!raw) {
      navigate("/login", { replace: true });
      return;
    }
    try {
      setPending(JSON.parse(raw) as PendingLogin);
    } catch {
      navigate("/login", { replace: true });
    }
    inputRefs.current[0]?.focus();
  }, [navigate]);

  const submit = async (code: string) => {
    if (!pending) return;
    if (code.length < 4) return;
    setSubmitting(true);
    try {
      await login(pending.emailOrPhone, code);
      sessionStorage.removeItem(PENDING_LOGIN_KEY);
      toast.success(
        language === "uz"
          ? "Kirish muvaffaqiyatli"
          : language === "ru"
            ? "Вход выполнен"
            : "Login successful",
      );
      navigate("/app/brain", { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : language === "uz"
            ? "Tizimga kirishda xatolik"
            : language === "ru"
              ? "Ошибка входа"
              : "Login failed";
      toast.error(message);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const code = newOtp.join("");
    if (code.length >= 4 && newOtp.slice(0, 4).every((d) => d !== "") && index >= 3) {
      // Auto-submit when at least 4 digits entered (backend accepts 4-6)
      const trimmed = code.replace(/(.+?)(0*)$/, (_m, head) => head);
      // Just submit the full collected string
      void submit(code.replace(/\s/g, ""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      void submit(otp.join(""));
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    const newOtp = ["", "", "", "", "", ""];
    pasted.forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    if (pasted.length >= 4) {
      void submit(pasted.join(""));
    }
  };

  const subtitle = pending
    ? language === "uz"
      ? `Biz ${pending.emailOrPhone} raqamiga kod yubordik`
      : language === "ru"
        ? `Мы отправили код на ${pending.emailOrPhone}`
        : `We sent a code to ${pending.emailOrPhone}`
    : t("otp.subtitle");

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-background">
      <div className="w-full max-w-[440px]">
        <Card className="shadow-[0_20px_25px_-5px_rgba(11,31,58,0.08),0_8px_10px_-6px_rgba(11,31,58,0.08)] p-12">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
                {t("otp.title")}
              </h2>
              <p className="text-text-secondary">{subtitle}</p>
            </div>

            <div className="flex gap-2 justify-center">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  disabled={submitting}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className={`
                    w-14 h-14 text-center text-2xl font-bold rounded-[10px]
                    border-2 bg-card text-navy-900
                    transition-all duration-200
                    ${digit ? "border-blue-600 ring-2 ring-blue-100" : "border-border-default"}
                    focus:border-blue-600 focus:ring-2 focus:ring-blue-100
                    outline-none disabled:opacity-50
                  `}
                  style={{ fontFamily: 'JetBrains Mono', fontFeatureSettings: "'tnum' 1" }}
                />
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <Button
                onClick={() => void submit(otp.join(""))}
                disabled={submitting || otp.join("").length < 4}
                className="w-full"
              >
                {submitting
                  ? language === "uz"
                    ? "Tekshirilmoqda…"
                    : language === "ru"
                      ? "Проверка…"
                      : "Verifying…"
                  : t("login.continue")}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-text-secondary hover:text-blue-600 transition-colors"
                  onClick={() => navigate("/login")}
                >
                  {t("otp.resend")}
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
