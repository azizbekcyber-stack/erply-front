import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { TrendingUp, DollarSign, Users, Plus } from "lucide-react";

const scenarios = [
  { icon: TrendingUp, label: "Production +20%", color: "bg-blue-100 text-blue-600" },
  { icon: DollarSign, label: "Xom ashyo +15%", color: "bg-warning-100 text-warning-600" },
  { icon: Users, label: "Yangi mijoz qo'shish", color: "bg-success-100 text-success-600" },
];

export function WhatIfQuick() {
  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-xl font-bold text-navy-900 mb-1" style={{ fontFamily: 'Manrope' }}>
          Tezkor What-if simulyatsiyalar
        </h2>
        <p className="text-sm text-text-secondary">Bir tugmada stsenariylarni ko'ring</p>
      </div>

      <div className="space-y-3 mb-4">
        {scenarios.map((scenario, index) => (
          <button
            key={index}
            className="w-full flex items-center gap-3 p-4 bg-cream-50 hover:bg-cream-100 border border-border-default rounded-[10px] transition-all hover:shadow-[0_1px_2px_0_rgba(11,31,58,0.08)] group"
          >
            <div className={`w-10 h-10 rounded-[8px] flex items-center justify-center ${scenario.color}`}>
              <scenario.icon className="w-5 h-5" />
            </div>
            <span className="flex-1 text-left font-medium text-navy-900 group-hover:text-blue-600 transition-colors">
              {scenario.label}
            </span>
            <svg className="w-5 h-5 text-text-tertiary group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>

      <Button className="w-full">
        <Plus className="w-4 h-4" />
        Yangi simulyatsiya yaratish
      </Button>
    </Card>
  );
}
