import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import type { Labor } from "./costCalculator";
import { calcLaborCost } from "./costCalculator";

interface LaborFormProps {
  labor: Labor;
  onChange: (patch: Partial<Labor>) => void;
}

export function LaborForm({ labor, onChange }: LaborFormProps) {
  const total = calcLaborCost(labor);
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-navy-900">Ish haqi</h3>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-wide text-text-tertiary">
            Jami ish haqi
          </div>
          <MoneyDisplay value={total} className="text-base font-bold" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <NumField
          label="Ishchilar soni"
          value={labor.workerCount}
          onChange={(v) => onChange({ workerCount: v })}
        />
        <NumField
          label="Soatlik stavka"
          value={labor.hourlyRate}
          step="0.01"
          onChange={(v) => onChange({ hourlyRate: v })}
        />
        <NumField
          label="Ishlangan soatlar"
          value={labor.hoursWorked}
          step="0.5"
          onChange={(v) => onChange({ hoursWorked: v })}
        />
      </div>
    </Card>
  );
}

function NumField({
  label,
  value,
  step = "1",
  onChange,
}: {
  label: string;
  value: number;
  step?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy-900 mb-1">
        {label}
      </label>
      <Input
        type="number"
        min={0}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="font-mono"
      />
    </div>
  );
}
