import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import type { Material } from "./costCalculator";
import { safeNumber } from "./costCalculator";

interface MaterialListProps {
  materials: Material[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Material>) => void;
  onRemove: (id: string) => void;
}

export function MaterialList({
  materials,
  onAdd,
  onUpdate,
  onRemove,
}: MaterialListProps) {
  return (
    <Card className="space-y-3">
      <Header title="Xom ashyo" count={materials.length} onAdd={onAdd} />

      {materials.length === 0 ? (
        <EmptyHint message="Hech qanday xom ashyo qo'shilmagan." />
      ) : (
        <div className="space-y-2">
          <Headings cols={["Nomi", "Narx", "Miqdor", "Jami", ""]} />
          {materials.map((m) => {
            const lineTotal = safeNumber(m.price) * safeNumber(m.amount);
            return (
              <div
                key={m.id}
                className="grid grid-cols-[1fr_140px_120px_140px_40px] gap-2 items-center"
              >
                <Input
                  value={m.name}
                  placeholder="Masalan: Paxta ipi"
                  onChange={(e) => onUpdate(m.id, { name: e.target.value })}
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={m.price}
                  onChange={(e) =>
                    onUpdate(m.id, { price: parseFloat(e.target.value) })
                  }
                  className="font-mono"
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={m.amount}
                  onChange={(e) =>
                    onUpdate(m.id, { amount: parseFloat(e.target.value) })
                  }
                  className="font-mono"
                />
                <div className="px-3 py-2 rounded-[10px] bg-cream-50 text-right">
                  <MoneyDisplay value={lineTotal} />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(m.id)}
                  aria-label="O'chirish"
                >
                  <Trash2 className="w-4 h-4 text-danger-600" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export function Header({
  title,
  count,
  onAdd,
}: {
  title: string;
  count: number;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-semibold text-navy-900">
        {title}{" "}
        <span className="text-text-tertiary font-normal">({count})</span>
      </h3>
      <Button variant="ghost" size="sm" onClick={onAdd}>
        <Plus className="w-4 h-4" /> Qo'shish
      </Button>
    </div>
  );
}

export function Headings({ cols }: { cols: string[] }) {
  // Match the same grid template the rows use so headings align.
  return (
    <div className="grid grid-cols-[1fr_140px_120px_140px_40px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-tertiary">
      {cols.map((c, i) => (
        <div key={i} className={i >= 1 && i <= 3 ? "text-right" : ""}>
          {c}
        </div>
      ))}
    </div>
  );
}

export function EmptyHint({ message }: { message: string }) {
  return (
    <div className="text-center text-sm text-text-tertiary py-4 border border-dashed border-border-default rounded-[10px]">
      {message}
    </div>
  );
}
