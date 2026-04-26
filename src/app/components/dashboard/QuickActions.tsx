import { Card } from "../ui/Card";
import { Search, DollarSign, Package, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";

const actions = [
  { icon: Search, label: "Brak skanerlash", description: "Kamera bilan sifat tekshirish", color: "bg-blue-600" },
  { icon: DollarSign, label: "Xarajat kiritish", description: "Haftalik xarajatlarni kiritish", color: "bg-success-600" },
  { icon: Package, label: "Ombor harakat", description: "Inventar kirimi/chiqimi", color: "bg-warning-600" },
  { icon: ShoppingCart, label: "Yangi buyurtma", description: "Mijoz buyurtmasini qo'shish", color: "bg-cyan-500" },
];

export function QuickActions() {
  const navigate = useNavigate();

  const handleAction = (label: string) => {
    if (label === "Xarajat kiritish") {
      navigate("/app/costs");
    } else if (label === "Ombor harakat") {
      navigate("/app/inventory");
    } else {
      toast.success(`${label} ochildi`);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900 mb-4" style={{ fontFamily: 'Manrope' }}>
        Tezkor amallar
      </h2>

      <div className="grid grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <Card
            key={index}
            hover
            className="cursor-pointer group transition-all hover:scale-105 active:scale-100"
            onClick={() => handleAction(action.label)}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className={`w-14 h-14 ${action.color} rounded-[14px] flex items-center justify-center group-hover:shadow-lg transition-shadow`}>
                <action.icon className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="font-semibold text-navy-900 mb-1">{action.label}</div>
                <div className="text-xs text-text-secondary">{action.description}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
