import { Trash2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import { EmptyHint, Header } from "./MaterialList";
import type { CostItem } from "./costCalculator";

interface CostListProps {
  title: string;
  placeholder?: string;
  items: CostItem[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<CostItem>) => void;
  onRemove: (id: string) => void;
}

/**
 * Reused for Utilities (kommunal) and Additional costs (qo'shimcha xarajatlar).
 */
export function CostList({
  title,
  placeholder = "Nomi",
  items,
  onAdd,
  onUpdate,
  onRemove,
}: CostListProps) {
  return (
    <Card className="space-y-3">
      <Header title={title} count={items.length} onAdd={onAdd} />

      {items.length === 0 ? (
        <EmptyHint message={`Hech qanday ${title.toLowerCase()} qo'shilmagan.`} />
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-[1fr_180px_40px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-tertiary">
            <div>Nomi</div>
            <div className="text-right">Summa</div>
            <div></div>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[1fr_180px_40px] gap-2 items-center"
            >
              <Input
                value={item.name}
                placeholder={placeholder}
                onChange={(e) => onUpdate(item.id, { name: e.target.value })}
              />
              <Input
                type="number"
                min={0}
                step="0.01"
                value={item.cost}
                onChange={(e) =>
                  onUpdate(item.id, { cost: parseFloat(e.target.value) })
                }
                className="font-mono"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(item.id)}
                aria-label="O'chirish"
              >
                <Trash2 className="w-4 h-4 text-danger-600" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
