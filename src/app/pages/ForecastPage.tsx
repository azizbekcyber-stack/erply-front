import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export function ForecastPage() {
  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
          Reja ish maydoni
        </h1>
        <div className="flex gap-2">
          <Button variant="ghost">Bekor qilish</Button>
          <Button>Saqlash va tasdiqlash</Button>
        </div>
      </div>

      <Card className="p-12 text-center">
        <p className="text-text-secondary">Forecast & Planning workspace - Spreadsheet grid coming soon</p>
      </Card>
    </div>
  );
}
