import { useMemo, useReducer } from "react";
import { toast } from "sonner";
import { Calculator, RotateCcw, Sparkles } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ConfirmDialog } from "../../components/expenses/ConfirmDialog";
import { useState } from "react";
import { MaterialList } from "./MaterialList";
import { CostList } from "./CostList";
import { LaborForm } from "./LaborForm";
import { SummaryPanel } from "./SummaryPanel";
import { CostAnalyzerDrawer } from "./CostAnalyzerDrawer";
import { calcTotals, safeNumber } from "./costCalculator";
import {
  costReducer,
  initialProduct,
  type CostListKey,
} from "./costReducer";
import { clearStoredProduct, useCostPersistence } from "./useCostPersistence";

export function CostCalculatorPage() {
  const [product, dispatch] = useReducer(costReducer, initialProduct);
  useCostPersistence(product, dispatch);

  const totals = useMemo(() => calcTotals(product), [product]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [analyzerOpen, setAnalyzerOpen] = useState(false);

  const handleReset = () => {
    dispatch({ type: "RESET" });
    clearStoredProduct();
    setConfirmReset(false);
    toast.success("Tozalandi");
  };

  const updateMaterial: React.ComponentProps<typeof MaterialList>["onUpdate"] =
    (id, patch) => dispatch({ type: "UPDATE_MATERIAL", id, patch });

  const removeMaterial = (id: string) =>
    dispatch({ type: "REMOVE_MATERIAL", id });

  const addCostItem = (list: CostListKey) =>
    dispatch({ type: "ADD_COST_ITEM", list });

  const updateCostItem = (list: CostListKey) =>
    (id: string, patch: { name?: string; cost?: number }) =>
      dispatch({ type: "UPDATE_COST_ITEM", list, id, patch });

  const removeCostItem = (list: CostListKey) => (id: string) =>
    dispatch({ type: "REMOVE_COST_ITEM", list, id });

  return (
    <div className="p-8 space-y-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-blue-100 text-blue-600 flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1
              className="text-3xl font-bold text-navy-900"
              style={{ fontFamily: "Manrope" }}
            >
              Tannarx kalkulyatori
            </h1>
            <p className="text-sm text-text-tertiary mt-1">
              Mahsulot tannarxini real vaqtda hisoblang. Ma'lumotlar shu brauzerda saqlanadi.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="purple" onClick={() => setAnalyzerOpen(true)}>
            <Sparkles className="w-4 h-4" /> AI Tahlil
          </Button>
          <Button variant="ghost" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="w-4 h-4" /> Tozalash
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="space-y-6">
          {/* Product info */}
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold text-navy-900">
              Mahsulot ma'lumotlari
            </h3>
            <div className="grid grid-cols-[1fr_180px] gap-3">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">
                  Mahsulot nomi
                </label>
                <Input
                  value={product.name}
                  onChange={(e) =>
                    dispatch({ type: "SET_NAME", name: e.target.value })
                  }
                  placeholder="Masalan: Yozgi ko'ylak A1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">
                  Miqdor (dona)
                </label>
                <Input
                  type="number"
                  min={1}
                  step="1"
                  value={product.quantity}
                  error={product.quantity <= 0}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_QUANTITY",
                      quantity: safeNumber(e.target.value),
                    })
                  }
                  className="font-mono"
                />
                {product.quantity <= 0 && (
                  <div className="text-xs text-danger-600 mt-1">
                    Miqdor 0 dan katta bo'lishi kerak
                  </div>
                )}
              </div>
            </div>
          </Card>

          <MaterialList
            materials={product.materials}
            onAdd={() => dispatch({ type: "ADD_MATERIAL" })}
            onUpdate={updateMaterial}
            onRemove={removeMaterial}
          />

          <CostList
            title="Kommunal"
            placeholder="Masalan: Elektr"
            items={product.utilities}
            onAdd={() => addCostItem("utilities")}
            onUpdate={updateCostItem("utilities")}
            onRemove={removeCostItem("utilities")}
          />

          <CostList
            title="Qo'shimcha xarajatlar"
            placeholder="Masalan: Logistika"
            items={product.additionalCosts}
            onAdd={() => addCostItem("additionalCosts")}
            onUpdate={updateCostItem("additionalCosts")}
            onRemove={removeCostItem("additionalCosts")}
          />

          <LaborForm
            labor={product.labor}
            onChange={(patch) => dispatch({ type: "SET_LABOR", patch })}
          />
        </div>

        <SummaryPanel product={product} totals={totals} />
      </div>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Hisob-kitobni tozalash"
        description="Barcha kiritilgan ma'lumotlar (jumladan, brauzer xotirasidagi nusxasi) o'chiriladi. Davom etamizmi?"
        confirmLabel="Tozalash"
        loading={false}
        onConfirm={handleReset}
      />

      <CostAnalyzerDrawer
        open={analyzerOpen}
        onClose={() => setAnalyzerOpen(false)}
        context={{ product, totals }}
      />
    </div>
  );
}
