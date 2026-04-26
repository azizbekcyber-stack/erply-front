import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ApiError, useRegisterMutation } from "../../api";

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  preferredLanguage: "uz" | "ru" | "en";
}

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
  preferredLanguage: "uz",
};

export function RegisterPage() {
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const register = useRegisterMutation();
  const [form, setForm] = useState<FormState>({ ...EMPTY, preferredLanguage: language });

  const text = labels[language];

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const phoneNumber = formatPhone(form.phoneNumber.trim());

    if (!firstName || !lastName || !email || !phoneNumber || !form.password) {
      toast.error(text.errMissing);
      return;
    }
    if (!isEmail(email)) {
      toast.error(text.errEmail);
      return;
    }
    if (form.password.length < 8) {
      toast.error(text.errPwShort);
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error(text.errPwMismatch);
      return;
    }

    register.mutate(
      {
        firstName,
        lastName,
        email,
        phoneNumber,
        password: form.password,
        preferredLanguage: form.preferredLanguage,
      },
      {
        onSuccess: () => {
          toast.success(text.success);
          navigate("/login", { replace: true });
        },
        onError: (e) =>
          toast.error(e instanceof ApiError ? e.message : text.errGeneric),
      },
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-cream-50 p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="register-neural" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <circle cx="50" cy="50" r="2" fill="#DBEAFE" />
                <line x1="50" y1="50" x2="100" y2="0" stroke="#DBEAFE" strokeWidth="1" />
                <line x1="50" y1="50" x2="100" y2="100" stroke="#DBEAFE" strokeWidth="1" />
                <line x1="50" y1="50" x2="0" y2="100" stroke="#DBEAFE" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#register-neural)" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-blue-600 rounded-[10px] flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="text-4xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
              Erply
            </span>
          </div>

          <div className="space-y-6 max-w-md">
            <p className="text-2xl text-navy-700 leading-relaxed">{text.brand}</p>
          </div>
        </div>

        <div className="relative z-10 flex gap-8 text-sm text-text-secondary">
          <span>150+ fabrika</span>
          <span>SQB hamkori</span>
          <span>ISO 27001</span>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-[480px] py-10">
          <Card className="shadow-[0_20px_25px_-5px_rgba(11,31,58,0.08),0_8px_10px_-6px_rgba(11,31,58,0.08)] p-10">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
                  {text.title}
                </h2>
                <p className="text-text-secondary">{text.subtitle}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-navy-900 mb-1">
                    {text.firstName}
                  </label>
                  <Input
                    value={form.firstName}
                    onChange={(e) => update("firstName", e.target.value)}
                    placeholder="Ali"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-900 mb-1">
                    {text.lastName}
                  </label>
                  <Input
                    value={form.lastName}
                    onChange={(e) => update("lastName", e.target.value)}
                    placeholder="Valiyev"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">
                  {text.email}
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">
                  {text.phone}
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary flex items-center gap-2">
                    <span className="text-navy-900 font-medium">+998</span>
                    <div className="w-px h-4 bg-border-default"></div>
                  </div>
                  <Input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => update("phoneNumber", e.target.value)}
                    placeholder="90 123 45 67"
                    className="pl-20"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-navy-900 mb-1">
                    {text.password}
                  </label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-900 mb-1">
                    {text.confirm}
                  </label>
                  <Input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                    placeholder="••••••••"
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">
                  {text.preferred}
                </label>
                <Select
                  value={form.preferredLanguage}
                  onValueChange={(v) => update("preferredLanguage", v as "uz" | "ru" | "en")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="uz">O'zbekcha</SelectItem>
                    <SelectItem value="ru">Русский</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={register.isPending}
              >
                {register.isPending ? text.submitting : text.submit}
              </Button>

              <p className="text-center text-sm text-text-secondary">
                {text.haveAccount}{" "}
                <button
                  type="button"
                  className="text-blue-600 hover:underline font-medium"
                  onClick={() => navigate("/login")}
                >
                  {text.signIn}
                </button>
              </p>
            </form>
          </Card>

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

const labels = {
  uz: {
    brand: "O'rta va kichik tekstil ishlab chiqaruvchilar uchun AI yordamida raqamli miya",
    title: "Ro'yxatdan o'tish",
    subtitle: "Yangi fabrika hisobini yarating",
    firstName: "Ism",
    lastName: "Familiya",
    email: "Email",
    phone: "Telefon raqam",
    password: "Parol",
    confirm: "Parolni tasdiqlang",
    preferred: "Tanlangan til",
    submit: "Ro'yxatdan o'tish",
    submitting: "Yuborilmoqda…",
    haveAccount: "Hisobingiz bormi?",
    signIn: "Kirish",
    success: "Hisob yaratildi. Endi tizimga kirishingiz mumkin.",
    errMissing: "Barcha majburiy maydonlarni to'ldiring",
    errEmail: "Email formati noto'g'ri",
    errPwShort: "Parol kamida 8 ta belgidan iborat bo'lishi kerak",
    errPwMismatch: "Parollar mos kelmadi",
    errGeneric: "Ro'yxatdan o'tishda xatolik",
  },
  ru: {
    brand: "Цифровой мозг с AI для средних и малых текстильных производителей",
    title: "Регистрация",
    subtitle: "Создайте новую учётную запись фабрики",
    firstName: "Имя",
    lastName: "Фамилия",
    email: "Email",
    phone: "Телефон",
    password: "Пароль",
    confirm: "Подтвердите пароль",
    preferred: "Предпочитаемый язык",
    submit: "Зарегистрироваться",
    submitting: "Отправка…",
    haveAccount: "Уже есть аккаунт?",
    signIn: "Войти",
    success: "Аккаунт создан. Теперь вы можете войти.",
    errMissing: "Заполните все обязательные поля",
    errEmail: "Неверный формат email",
    errPwShort: "Пароль должен быть не менее 8 символов",
    errPwMismatch: "Пароли не совпадают",
    errGeneric: "Ошибка регистрации",
  },
  en: {
    brand: "The Digital Brain for mid-sized textile manufacturers, powered by AI",
    title: "Create account",
    subtitle: "Register a new factory account",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    password: "Password",
    confirm: "Confirm password",
    preferred: "Preferred language",
    submit: "Create account",
    submitting: "Submitting…",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
    success: "Account created. You can now sign in.",
    errMissing: "Fill in all required fields",
    errEmail: "Invalid email format",
    errPwShort: "Password must be at least 8 characters",
    errPwMismatch: "Passwords don't match",
    errGeneric: "Registration failed",
  },
} as const;

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function formatPhone(raw: string): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("998")) return `+${digits}`;
  return `+998${digits}`;
}
