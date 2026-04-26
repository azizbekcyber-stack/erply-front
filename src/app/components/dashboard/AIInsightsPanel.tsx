import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Sparkles, FileText, Download } from "lucide-react";

export function AIInsightsPanel() {
  return (
    <Card className="bg-gradient-to-r from-ai-purple-50 to-blue-50 border-ai-purple-100">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-ai-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-6 h-6 text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-navy-900 mb-2">Erply AI tahlili</h3>
          <p className="text-navy-900 leading-relaxed">
            Bu hafta CPU 8% pasaydi. Asosiy sabab — xom ashyo narxlari (-12%) va ishlab chiqarish samaradorligi (+5%).
            Kelgusi haftada barqaror trend kutilmoqda.
          </p>
        </div>

        <div className="flex gap-2 flex-shrink-0">
          <Button variant="purple" size="sm">
            <FileText className="w-4 h-4" />
            Batafsil tahlil
          </Button>
          <Button variant="ghost" size="sm">
            <Download className="w-4 h-4" />
            Eksport
          </Button>
        </div>
      </div>
    </Card>
  );
}
