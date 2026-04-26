import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { KpiSummaryDTO } from "../../../api";
import { formatCompactNumber, formatNumber, formatPercent } from "../../../lib/format";

interface CompassCardProps {
  kpi?: KpiSummaryDTO | null;
  loading?: boolean;
}

const costBuckets = [
  { name: "Xom ashyo", value: 45, color: "#1E40AF" },
  { name: "Ish haqi", value: 25, color: "#2563EB" },
  { name: "Kommunal", value: 12, color: "#3B82F6" },
  { name: "Kredit foizi", value: 10, color: "#60A5FA" },
  { name: "Amortizatsiya", value: 8, color: "#DBEAFE" },
];

function verdictBadge(verdict: string | undefined): { variant: "success" | "danger" | "warning" | "default"; emoji: string } {
  switch (verdict) {
    case "To'g'ri yo'nalishda":
      return { variant: "success", emoji: "🟢" };
    case "Noto'g'ri yo'nalishda":
      return { variant: "danger", emoji: "🔴" };
    case "Diqqat kerak":
      return { variant: "warning", emoji: "🟡" };
    default:
      return { variant: "default", emoji: "⚪" };
  }
}

function TrendBadge({ value, invert = false }: { value: number | null | undefined; invert?: boolean }) {
  if (value == null || value === 0)
    return (
      <div className="flex items-center gap-1 text-xs text-text-tertiary">
        <Minus className="w-3 h-3" />
        <span>0%</span>
      </div>
    );
  const goodWhenUp = !invert;
  const isUp = value > 0;
  const isGood = goodWhenUp ? isUp : !isUp;
  const Icon = isUp ? ArrowUp : ArrowDown;
  return (
    <div className={`flex items-center gap-1 text-xs ${isGood ? "text-success-600" : "text-danger-600"}`}>
      <Icon className="w-3 h-3" />
      <span>{Math.abs(value).toFixed(1)}%</span>
    </div>
  );
}

export function CompassCard({ kpi, loading }: CompassCardProps) {
  const verdict = kpi?.compassVerdict ?? "No data";
  const badge = verdictBadge(verdict);

  return (
    <Card className="shadow-[0_1px_2px_0_rgba(11,31,58,0.08)] h-full flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <div className="relative w-80 h-80 mb-6">
          <svg viewBox="0 0 320 320" className="w-full h-full">
            {costBuckets.map((bucket, index) => {
              const total = costBuckets.reduce((sum, b) => sum + b.value, 0);
              const previousTotal = costBuckets.slice(0, index).reduce((sum, b) => sum + b.value, 0);
              const startAngle = (previousTotal / total) * 360 - 90;
              const endAngle = ((previousTotal + bucket.value) / total) * 360 - 90;
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              const innerRadius = 80;
              const outerRadius = 140;
              const x1 = 160 + innerRadius * Math.cos(startRad);
              const y1 = 160 + innerRadius * Math.sin(startRad);
              const x2 = 160 + outerRadius * Math.cos(startRad);
              const y2 = 160 + outerRadius * Math.sin(startRad);
              const x3 = 160 + outerRadius * Math.cos(endRad);
              const y3 = 160 + outerRadius * Math.sin(endRad);
              const x4 = 160 + innerRadius * Math.cos(endRad);
              const y4 = 160 + innerRadius * Math.sin(endRad);
              const largeArc = bucket.value / total > 0.5 ? 1 : 0;
              return (
                <path
                  key={index}
                  d={`M ${x1} ${y1} L ${x2} ${y2} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x3} ${y3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1} ${y1}`}
                  fill={bucket.color}
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                />
              );
            })}
            <circle cx="160" cy="160" r="75" fill="white" stroke="#E2E8F0" strokeWidth="2" />
            <g className="animate-pulse" style={{ animationDuration: "2s" }}>
              <defs>
                <linearGradient id="needleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: "#2563EB", stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: "#60A5FA", stopOpacity: 1 }} />
                </linearGradient>
              </defs>
              <path
                d="M 160 160 L 190 100 L 160 110 L 130 100 Z"
                fill="url(#needleGradient)"
                stroke="white"
                strokeWidth="2"
              />
              <circle cx="160" cy="160" r="8" fill="#2563EB" stroke="white" strokeWidth="2" />
            </g>
          </svg>
        </div>

        <div className="text-center mb-4">
          <div className="mono text-5xl font-bold text-navy-900 mb-1" style={{ fontFeatureSettings: "'tnum' 1" }}>
            {loading ? "…" : formatNumber(kpi?.costPerUnit, 0)}
          </div>
          <div className="text-sm text-text-secondary">so'm / dona</div>
        </div>

        <Badge variant={badge.variant} className="mb-4 px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{badge.emoji}</span>
            <span className="font-semibold">{verdict}</span>
          </div>
        </Badge>

        {kpi?.cpuTrend != null && <TrendBadge value={kpi.cpuTrend} invert />}
      </div>

      <div className="border-t border-border-default pt-4 grid grid-cols-3 gap-4">
        <div>
          <div className="text-xs text-text-tertiary mb-1">CPU</div>
          <div className="mono text-lg font-bold text-navy-900" style={{ fontFeatureSettings: "'tnum' 1" }}>
            {formatCompactNumber(kpi?.costPerUnit)}
          </div>
          <TrendBadge value={kpi?.cpuTrend} invert />
        </div>
        <div>
          <div className="text-xs text-text-tertiary mb-1">Production</div>
          <div className="mono text-lg font-bold text-navy-900" style={{ fontFeatureSettings: "'tnum' 1" }}>
            {formatCompactNumber(kpi?.productionQuantity)}
          </div>
          <TrendBadge value={kpi?.productionTrend} />
        </div>
        <div>
          <div className="text-xs text-text-tertiary mb-1">Defects</div>
          <div className="mono text-lg font-bold text-navy-900" style={{ fontFeatureSettings: "'tnum' 1" }}>
            {formatPercent(kpi?.defectRate)}
          </div>
          <TrendBadge value={kpi?.defectTrend} invert />
        </div>
      </div>
    </Card>
  );
}
