import { createContext, useContext, useState, ReactNode } from "react";

type Language = "uz" | "ru" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  uz: {
    "login.title": "Tizimga kirish",
    "login.subtitle": "Telefon raqamingizni kiriting, biz SMS yuboramiz",
    "login.continue": "Davom etish",
    "login.new": "Yangi fabrikamisiz? Ro'yxatdan o'tish",
    "otp.title": "Kodni kiriting",
    "otp.subtitle": "Biz +998 90 123 45 67 raqamiga SMS yuborgan edik",
    "otp.resend": "Qayta yuborish",
    "nav.brain": "Digital Brain",
    "nav.reports": "Hisobotlar",
    "nav.opportunities": "Imkoniyatlar",
    "nav.forecast": "Prognoz va rejalashtirish",
    "nav.inventory": "Ombor",
    "nav.production": "Ishlab chiqarish",
    "nav.orders": "Buyurtmalar",
    "nav.costs": "Xarajatlar",
    "nav.expenses": "Kirim/Chiqim",
    "nav.costCalculator": "Tannarx kalkulyatori",
    "nav.quality": "Sifat",
    "nav.ai": "Erply AI",
    "nav.agents": "AI Agentlar",
    "nav.whatif": "What-if Simulator",
    "nav.factories": "Fabrikalar",
    "nav.integrations": "Integratsiyalar",
    "nav.settings": "Sozlamalar",
    "greeting.hello": "Salom",
    "greeting.subtitle": "Bu yerda fabrikangizning real vaqtdagi raqamli aksini ko'rishingiz mumkin",
    "direction.right": "To'g'ri yo'nalishda",
    "direction.attention": "Diqqat kerak",
    "direction.wrong": "Noto'g'ri yo'nalishda",
    "opportunities.today": "Bugungi imkoniyatlar",
    "opportunities.all": "Hammasi",
    "opportunities.review": "Ko'rib chiqish",
    "opportunities.skip": "O'tkazib yuborish",
    "btn.save": "Saqlash",
    "btn.cancel": "Bekor qilish",
    "btn.continue": "Davom etish",
    "btn.confirm": "Tasdiqlash",
    "btn.download": "Yuklab olish",
    "btn.export": "Eksport",
  },
  ru: {
    "login.title": "Вход в систему",
    "login.subtitle": "Введите номер телефона, мы отправим SMS",
    "login.continue": "Продолжить",
    "login.new": "Новая фабрика? Зарегистрироваться",
    "otp.title": "Введите код",
    "otp.subtitle": "Мы отправили SMS на +998 90 123 45 67",
    "otp.resend": "Отправить снова",
    "nav.brain": "Digital Brain",
    "nav.reports": "Отчеты",
    "nav.opportunities": "Возможности",
    "nav.forecast": "Прогноз и планирование",
    "nav.inventory": "Склад",
    "nav.production": "Производство",
    "nav.orders": "Заказы",
    "nav.costs": "Расходы",
    "nav.expenses": "Приход/Расход",
    "nav.costCalculator": "Калькулятор себестоимости",
    "nav.quality": "Качество",
    "nav.ai": "Erply AI",
    "nav.agents": "AI Агенты",
    "nav.whatif": "What-if Симулятор",
    "nav.factories": "Фабрики",
    "nav.integrations": "Интеграции",
    "nav.settings": "Настройки",
    "greeting.hello": "Здравствуйте",
    "greeting.subtitle": "Здесь вы можете видеть цифровое отражение вашей фабрики в реальном времени",
    "direction.right": "Правильное направление",
    "direction.attention": "Нужно внимание",
    "direction.wrong": "Неправильное направление",
    "opportunities.today": "Возможности сегодня",
    "opportunities.all": "Все",
    "opportunities.review": "Просмотреть",
    "opportunities.skip": "Пропустить",
    "btn.save": "Сохранить",
    "btn.cancel": "Отменить",
    "btn.continue": "Продолжить",
    "btn.confirm": "Подтвердить",
    "btn.download": "Скачать",
    "btn.export": "Экспорт",
  },
  en: {
    "login.title": "Sign In",
    "login.subtitle": "Enter your phone number, we'll send you an SMS",
    "login.continue": "Continue",
    "login.new": "New factory? Register",
    "otp.title": "Enter code",
    "otp.subtitle": "We sent an SMS to +998 90 123 45 67",
    "otp.resend": "Resend",
    "nav.brain": "Digital Brain",
    "nav.reports": "Reports",
    "nav.opportunities": "Opportunities",
    "nav.forecast": "Forecast & Planning",
    "nav.inventory": "Inventory",
    "nav.production": "Production",
    "nav.orders": "Orders",
    "nav.costs": "Costs",
    "nav.expenses": "Income/Expense",
    "nav.costCalculator": "Cost Calculator",
    "nav.quality": "Quality",
    "nav.ai": "Erply AI",
    "nav.agents": "AI Agents",
    "nav.whatif": "What-if Simulator",
    "nav.factories": "Factories",
    "nav.integrations": "Integrations",
    "nav.settings": "Settings",
    "greeting.hello": "Hello",
    "greeting.subtitle": "Here you can see the real-time digital reflection of your factory",
    "direction.right": "Right direction",
    "direction.attention": "Attention needed",
    "direction.wrong": "Wrong direction",
    "opportunities.today": "Today's opportunities",
    "opportunities.all": "All",
    "opportunities.review": "Review",
    "opportunities.skip": "Skip",
    "btn.save": "Save",
    "btn.cancel": "Cancel",
    "btn.continue": "Continue",
    "btn.confirm": "Confirm",
    "btn.download": "Download",
    "btn.export": "Export",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("uz");

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
