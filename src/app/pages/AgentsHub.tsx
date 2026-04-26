import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Bot, TrendingUp, Package, Shield, DollarSign, Users, Activity } from "lucide-react";

const agents = [
  {
    id: 1,
    name: "Talab Agenti",
    description: "Talabni real vaqtda prognoz qiladi",
    icon: TrendingUp,
    status: "Faol" as const,
    stats: { skus: 247, accuracy: 87, lastRun: "12 min" },
  },
  {
    id: 2,
    name: "Taklif Agenti",
    description: "Yetkazib beruvchilar va quvvatni optimallashtiradi",
    icon: Users,
    status: "Faol" as const,
    stats: { suppliers: 18, savings: "12%", lastRun: "8 min" },
  },
  {
    id: 3,
    name: "Inventar Agenti (Pulse AI)",
    description: "Har bir SKU uchun dinamik xavfsiz zaxira",
    icon: Package,
    status: "Faol" as const,
    stats: { skus: 247, optimized: 89, lastRun: "5 min" },
  },
  {
    id: 4,
    name: "Tan Narx Agenti",
    description: "Birlik iqtisodiyotini kuzatib boradi",
    icon: DollarSign,
    status: "Faol" as const,
    stats: { tracked: 247, alerts: 3, lastRun: "3 min" },
  },
  {
    id: 5,
    name: "Sifat Agenti",
    description: "Brak namunalarini tahlil qiladi",
    icon: Shield,
    status: "Faol" as const,
    stats: { inspections: 1450, defectRate: "2.1%", lastRun: "1 min" },
  },
  {
    id: 6,
    name: "PGA Agenti",
    description: "Reja vs haqiqat farqini tahlil qiladi",
    icon: Activity,
    status: "Idle" as const,
    stats: { reports: 24, variance: "-2.8%", lastRun: "1 soat" },
  },
];

export function AgentsHub() {
  return (
    <div className="p-8 space-y-6 max-w-[1440px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-navy-900 mb-2" style={{ fontFamily: 'Manrope' }}>
          AI Agentlari
        </h1>
        <p className="text-text-secondary">Avtonom AI yordamchilari sizning fabrikangiz uchun</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <div className="text-sm text-text-tertiary mb-1">Active agents</div>
          <div className="text-3xl font-bold text-navy-900 mono">6</div>
        </Card>
        <Card>
          <div className="text-sm text-text-tertiary mb-1">Tasks today</div>
          <div className="text-3xl font-bold text-navy-900 mono">142</div>
        </Card>
        <Card>
          <div className="text-sm text-text-tertiary mb-1">Issues prevented</div>
          <div className="text-3xl font-bold text-success-600 mono">8</div>
        </Card>
        <Card>
          <div className="text-sm text-text-tertiary mb-1">Working capital saved</div>
          <div className="text-3xl font-bold text-success-600 mono">18M</div>
        </Card>
      </div>

      {/* Agents grid */}
      <div className="grid grid-cols-3 gap-6">
        {agents.map((agent) => (
          <Card key={agent.id} hover className="cursor-pointer">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-ai-purple-100 rounded-full flex items-center justify-center">
                  <agent.icon className="w-6 h-6 text-ai-purple-600" />
                </div>
                <Badge variant={agent.status === "Faol" ? "success" : "default"}>
                  {agent.status}
                </Badge>
              </div>

              <div>
                <h3 className="font-bold text-navy-900 mb-1">{agent.name}</h3>
                <p className="text-sm text-text-secondary">{agent.description}</p>
              </div>

              <div className="pt-3 border-t border-border-default space-y-1">
                {Object.entries(agent.stats).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-text-tertiary capitalize">{key}:</span>
                    <span className="text-navy-900 font-medium mono">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="flex-1 text-xs">
                  Sozlash
                </Button>
                <Button size="sm" variant="ghost" className="flex-1 text-xs">
                  Tarix
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
