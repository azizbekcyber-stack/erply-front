import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Plus } from "lucide-react";

export function InventoryPage() {
  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
          Ombor
        </h1>
        <Button>
          <Plus className="w-4 h-4" />
          Yangi maxsulot
        </Button>
      </div>

      <Card className="p-12 text-center">
        <p className="text-text-secondary">Inventory table coming soon</p>
      </Card>
    </div>
  );
}
