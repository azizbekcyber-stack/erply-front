import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { useFactory } from "../../context/FactoryContext";
import {
  Brain,
  BarChart3,
  Target,
  TrendingUp,
  Package,
  Scissors,
  ShoppingCart,
  DollarSign,
  Search,
  Sparkles,
  Bot,
  TrendingDown,
  Link2,
  Settings,
  LogOut,
  Check,
  Factory,
} from "lucide-react";
import { cn } from "../../../lib/utils";

const navigationSections = [
  {
    id: "main",
    title: { uz: "ASOSIY", ru: "ОСНОВНОЕ", en: "MAIN" },
    items: [
      { path: "/app/brain", icon: Brain, label: "nav.brain", hasNotification: false },
      { path: "/app/reports", icon: BarChart3, label: "nav.reports", hasNotification: false },
      { path: "/app/opportunities", icon: Target, label: "nav.opportunities", hasNotification: true },
      { path: "/app/forecast", icon: TrendingUp, label: "nav.forecast", hasNotification: false },
      { path: "/app/inventory", icon: Package, label: "nav.inventory", hasNotification: false },
      { path: "/app/production", icon: Scissors, label: "nav.production", hasNotification: false },
      { path: "/app/orders", icon: ShoppingCart, label: "nav.orders", hasNotification: false },
      { path: "/app/expenses", icon: DollarSign, label: "nav.expenses", hasNotification: false },
      { path: "/app/quality", icon: Search, label: "nav.quality", hasNotification: false },
    ],
  },
  {
    id: "ai",
    title: { uz: "AI", ru: "AI", en: "AI" },
    items: [
      { path: "/app/ai", icon: Sparkles, label: "nav.ai", hasNotification: false, iconClass: "text-ai-purple-600" },
      { path: "/app/agents", icon: Bot, label: "nav.agents", hasNotification: false },
      { path: "/app/whatif", icon: TrendingDown, label: "nav.whatif", hasNotification: false },
    ],
  },
  {
    id: "system",
    title: { uz: "TIZIM", ru: "СИСТЕМА", en: "SYSTEM" },
    items: [
      { path: "/app/factories", icon: Factory, label: "nav.factories", hasNotification: false },
      { path: "/app/integrations", icon: Link2, label: "nav.integrations", hasNotification: false },
      { path: "/app/settings", icon: Settings, label: "nav.settings", hasNotification: false },
    ],
  },
];

const ROLE_LABEL: Record<string, { uz: string; ru: string; en: string }> = {
  ROLE_SUPER_ADMIN: { uz: "Super admin", ru: "Супер админ", en: "Super admin" },
  ROLE_FACTORY_OWNER: { uz: "Egasi", ru: "Владелец", en: "Owner" },
  ROLE_DIRECTOR: { uz: "Direktor", ru: "Директор", en: "Director" },
  ROLE_ACCOUNTANT: { uz: "Buxgalter", ru: "Бухгалтер", en: "Accountant" },
  ROLE_FLOOR_MANAGER: { uz: "Sex boshlig'i", ru: "Начальник цеха", en: "Floor manager" },
  ROLE_OPERATOR: { uz: "Operator", ru: "Оператор", en: "Operator" },
  ROLE_BANK_VIEWER: { uz: "Bank", ru: "Банк", en: "Bank" },
};

export function Sidebar() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { user, logout } = useAuth();
  const { factory, factories, setFactoryId, factoryId } = useFactory();
  const [factoryMenuOpen, setFactoryMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const initial = user?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase() ?? "U";
  const factoryInitial = factory?.name?.[0] ?? "?";
  const fullName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email ||
    "—";
  const roleLabel = user?.role ? ROLE_LABEL[user.role]?.[language] ?? user.role : "";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="w-60 bg-card border-r border-border-default flex flex-col">
      {/* Workspace switcher */}
      <div className="p-4 border-b border-border-default relative">
        <button
          onClick={() => setFactoryMenuOpen((v) => !v)}
          className="w-full flex items-center justify-between p-3 rounded-[10px] hover:bg-cream-50 transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-blue-600 rounded-[6px] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">{factoryInitial}</span>
            </div>
            <div className="min-w-0 text-left">
              <div className="text-sm font-semibold text-navy-900 truncate">
                {factory?.name ??
                  (language === "uz"
                    ? "Fabrika tanlanmagan"
                    : language === "ru"
                      ? "Фабрика не выбрана"
                      : "No factory selected")}
              </div>
              {factory?.region && (
                <div className="text-xs text-text-tertiary truncate">{factory.region}</div>
              )}
            </div>
          </div>
          <svg className="w-4 h-4 text-text-tertiary group-hover:text-navy-900 transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {factoryMenuOpen && factories.length > 0 && (
          <div className="absolute left-4 right-4 top-full mt-1 bg-card border border-border-default rounded-[10px] shadow-lg z-20 max-h-72 overflow-y-auto">
            {factories.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFactoryId(f.id);
                  setFactoryMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-cream-50 transition-colors text-left"
              >
                <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-[6px] flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {f.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-navy-900 truncate">{f.name}</div>
                  <div className="text-xs text-text-tertiary truncate">{f.region}</div>
                </div>
                {factoryId === f.id && <Check className="w-4 h-4 text-blue-600" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navigationSections.map((section) => (
          <div key={section.id}>
            <h3 className="text-xs font-bold text-text-tertiary mb-2 px-3">
              {section.title[language]}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2 rounded-[10px] transition-all duration-200 relative group",
                      isActive
                        ? "bg-blue-100 text-blue-600 border-l-[3px] border-blue-600 pl-[9px]"
                        : "text-navy-900 hover:bg-cream-50"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn("w-5 h-5", item.iconClass, isActive && "text-blue-600")} />
                      <span className="text-sm font-medium flex-1">{t(item.label)}</span>
                      {item.hasNotification && (
                        <div className="w-2 h-2 bg-danger-600 rounded-full"></div>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User card */}
      <div className="p-4 border-t border-border-default relative">
        <button
          onClick={() => setUserMenuOpen((v) => !v)}
          className="w-full flex items-center gap-3 p-3 rounded-[10px] hover:bg-cream-50 transition-colors group"
        >
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-semibold">{initial}</span>
          </div>
          <div className="flex-1 text-left min-w-0">
            <div className="text-sm font-semibold text-navy-900 truncate">{fullName}</div>
            <div className="text-xs text-text-secondary truncate">{roleLabel}</div>
          </div>
        </button>
        {userMenuOpen && (
          <div className="absolute left-4 right-4 bottom-full mb-1 bg-card border border-border-default rounded-[10px] shadow-lg z-20 overflow-hidden">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-3 hover:bg-cream-50 transition-colors text-left text-danger-600"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">
                {language === "uz" ? "Chiqish" : language === "ru" ? "Выйти" : "Sign out"}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
