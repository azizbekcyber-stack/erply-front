import { Card } from "../ui/Card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ArrowRight } from "lucide-react";

const data = [
  { name: "Production", plan: 140, actual: 145 },
  { name: "CPU", plan: 920000, actual: 850000 },
  { name: "Defects", plan: 2.5, actual: 2.1 },
  { name: "On-time", plan: 92, actual: 95 },
  { name: "Revenue", plan: 95, actual: 98 },
];

export function PostGameAnalysis() {
  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-xl font-bold text-navy-900 mb-1" style={{ fontFamily: 'Manrope' }}>
          Post-Game Analysis: O'tgan hafta
        </h2>
        <p className="text-sm text-text-secondary">Reja vs Haqiqat</p>
      </div>

      <div className="h-64 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
            <YAxis tick={{ fill: '#475569', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                boxShadow: '0 4px 6px -1px rgba(11,31,58,0.08)',
              }}
            />
            <Legend />
            <Bar dataKey="plan" fill="#94A3B8" name="Reja" radius={[6, 6, 0, 0]} />
            <Bar dataKey="actual" fill="#2563EB" name="Haqiqat" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Jami farq:</span>
          <span className="font-bold text-success-600 mono">-2.8%</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Asosiy sababchi:</span>
          <span className="font-medium text-navy-900">brak pasaydi</span>
        </div>
      </div>

      <button className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline">
        To'liq tahlil
        <ArrowRight className="w-4 h-4" />
      </button>
    </Card>
  );
}
