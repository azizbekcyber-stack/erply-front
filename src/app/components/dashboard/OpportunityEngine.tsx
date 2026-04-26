import { useLanguage } from "../../context/LanguageContext";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { AlertTriangle, TrendingUp, AlertCircle, Eye } from "lucide-react";
import { toast } from "sonner";

const opportunities = [
  {
    id: 1,
    priority: "P1" as const,
    category: "Inventar",
    icon: AlertTriangle,
    title: "Polo Klassik — 14 kun zaxira qoldi",
    description: "Sotuvlar oshmoqda, lekin ishlab chiqarish rejalashtirilmagan",
    variant: "danger" as const,
  },
  {
    id: 2,
    priority: "P1" as const,
    category: "Talab",
    icon: TrendingUp,
    title: "T-Shirt Basic — talab 22% oshdi, ishlab chiqarish kam",
    description: "Kelgusi 3 haftada stockout riski 87%",
    variant: "danger" as const,
  },
  {
    id: 3,
    priority: "P2" as const,
    category: "Sifat",
    icon: AlertCircle,
    title: "Trener Sport — brak 3.8% (norma 2%)",
    description: "O'tgan haftaga nisbatan 1.2pp ortdi",
    variant: "warning" as const,
  },
  {
    id: 4,
    priority: "P2" as const,
    category: "Narx",
    icon: TrendingUp,
    title: "Hoodie Bolalar — narxni 8% oshirish mumkin",
    description: "Raqobatchilar narxlari 12% yuqori, talab elastik emas",
    variant: "warning" as const,
  },
  {
    id: 5,
    priority: "P3" as const,
    category: "Mijoz",
    icon: Eye,
    title: "Ko'ylak Kanvas — yangi mijoz so'rov yubordi",
    description: "Hilfiger Tashkent 500 dona/oy buyurtma bermoqchi",
    variant: "info" as const,
  },
];

export function OpportunityEngine() {
  const { t } = useLanguage();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
          {t("opportunities.today")} (5)
        </h2>
        <button className="text-sm font-medium text-blue-600 hover:underline">
          {t("opportunities.all")}
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 -mx-8 px-8 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        {opportunities.map((opp) => (
          <Card
            key={opp.id}
            hover
            className="min-w-[280px] flex-shrink-0"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <Badge variant={opp.variant}>
                  {opp.priority} {opp.category}
                </Badge>
                <opp.icon className={`w-5 h-5 ${
                  opp.variant === "danger" ? "text-danger-600" :
                  opp.variant === "warning" ? "text-warning-600" :
                  "text-info-600"
                }`} />
              </div>

              <div>
                <h3 className="font-semibold text-navy-900 mb-1 leading-snug">
                  {opp.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {opp.description}
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => toast.success("Imkoniyat ko'rib chiqilmoqda")}
                >
                  {t("opportunities.review")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => toast.info("Imkoniyat o'tkazib yuborildi")}
                >
                  {t("opportunities.skip")}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
