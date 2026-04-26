import { Card } from "../../components/ui/Card";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import type { CostBreakdown, Product } from "./costCalculator";

interface SummaryPanelProps {
  product: Product;
  totals: CostBreakdown;
}

export function SummaryPanel({ product, totals }: SummaryPanelProps) {
  const quantityValid = product.quantity > 0;

  return (
    <Card className="space-y-3 sticky top-4">
      <div>
        <h3 className="text-sm font-semibold text-navy-900">Hisob-kitob</h3>
        <p className="text-xs text-text-tertiary">
          {product.name ? product.name : "Mahsulot"}
        </p>
      </div>

      <div className="space-y-2">
        <Row label="Xom ashyo" value={totals.materialCost} />
        <Row label="Kommunal" value={totals.utilityCost} />
        <Row label="Qo'shimcha" value={totals.additionalCost} />
        <Row label="Ish haqi" value={totals.laborCost} />
      </div>

      <div className="border-t border-border-default pt-3 space-y-2">
        <Row
          label="Jami tannarx"
          value={totals.totalCost}
          emphasis
        />
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold text-navy-900">
            Bir donaga
          </span>
          {quantityValid ? (
            <MoneyDisplay
              value={totals.costPerUnit}
              className="text-lg font-bold"
            />
          ) : (
            <span className="text-xs text-danger-600">
              Miqdor 0 dan katta bo'lishi kerak
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

function Row({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: number;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span
        className={
          emphasis
            ? "text-sm font-semibold text-navy-900"
            : "text-sm text-text-secondary"
        }
      >
        {label}
      </span>
      <MoneyDisplay
        value={value}
        className={emphasis ? "text-base font-bold" : ""}
      />
    </div>
  );
}
