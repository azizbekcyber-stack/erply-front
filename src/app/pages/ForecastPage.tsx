import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowDownCircle,
  Check,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Layers,
  Package,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { ConfirmDialog } from "../components/expenses/ConfirmDialog";
import { MoneyDisplay } from "../components/expenses/MoneyDisplay";
import {
  buildInventoryCatalog,
  classifyHealth,
  type StockHealth,
} from "../data/dashboardProducts";
import {
  buildPlanRows,
  computePlanKpi,
  type PlanRow,
} from "./forecast/planUtils";
import { usePlanStorage } from "./forecast/usePlanStorage";

type SortKey =
  | "sku"
  | "stock"
  | "risk"
  | "expected"
  | "recommended"
  | "plan"
  | "revenue";

const HEALTH_BADGE: Record<
  StockHealth,
  { variant: "danger" | "warning" | "success"; label: string }
> = {
  stockout: { variant: "danger", label: "Tugayapti" },
  excess: { variant: "warning", label: "Ortiqcha" },
  healthy: { variant: "success", label: "Sog'lom" },
};

export function ForecastPage() {
  const products = useMemo(() => buildInventoryCatalog(), []);
  const { overrides, setPlan, resetSku, resetAll } = usePlanStorage();
  const [confirmReset, setConfirmReset] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "risk",
    dir: "desc",
  });

  const rows = useMemo(
    () => buildPlanRows(products, overrides),
    [products, overrides],
  );

  const sorted = useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      switch (sort.key) {
        case "sku":
          return a.sku.localeCompare(b.sku) * factor;
        case "stock":
          return ((a.daysRemaining ?? 999) - (b.daysRemaining ?? 999)) * factor;
        case "risk":
          return ((a.forecastRisk ?? 0) - (b.forecastRisk ?? 0)) * factor;
        case "expected":
          return (a.expected - b.expected) * factor;
        case "recommended":
          return (a.recommended - b.recommended) * factor;
        case "plan":
          return (a.plan - b.plan) * factor;
        case "revenue":
          return (a.plannedRevenue - b.plannedRevenue) * factor;
      }
    });
  }, [rows, sort]);

  const kpi = useMemo(() => computePlanKpi(rows), [rows]);

  // Top-5 by forecast risk for the chart
  const chartData = useMemo(
    () =>
      [...rows]
        .filter((r) => r.forecastRisk != null)
        .sort((a, b) => (b.forecastRisk ?? 0) - (a.forecastRisk ?? 0))
        .slice(0, 8)
        .map((r) => ({
          sku: shortSku(r.sku),
          risk: r.forecastRisk ?? 0,
          plan: r.plan,
        })),
    [rows],
  );

  const handleApplyAll = () => {
    rows.forEach((r) => setPlan(r.sku, r.recommended));
    toast.success("Tavsiya etilgan miqdorlar qo'llanildi");
  };

  const handleSave = () => {
    // localStorage already syncs via the hook, this is just a UX confirmation
    toast.success("Reja saqlandi (brauzer xotirasiga)");
  };

  return (
    <div className="p-8 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-3xl font-bold text-navy-900"
            style={{ fontFamily: "Manrope" }}
          >
            Prognoz va rejalashtirish
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            Dashboard'dagi mahsulotlar bo'yicha kelgusi davr uchun ishlab chiqarish rejasini tuzing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="w-4 h-4" /> Bekor qilish
          </Button>
          <Button variant="ghost" onClick={handleApplyAll}>
            <ArrowDownCircle className="w-4 h-4" /> Tavsiyani qo'llash
          </Button>
          <Button onClick={handleSave}>
            <Check className="w-4 h-4" /> Saqlash va tasdiqlash
          </Button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="Mahsulotlar"
          icon={<Layers className="w-4 h-4" />}
          value={String(kpi.totalProducts)}
        />
        <KpiCard
          label="Yuqori risk"
          icon={<AlertTriangle className="w-4 h-4" />}
          value={String(kpi.highRisk)}
          tone={kpi.highRisk > 0 ? "danger" : "default"}
        />
        <KpiCard
          label="Reja jami"
          icon={<Package className="w-4 h-4" />}
          value={`${kpi.totalPlanQty.toLocaleString("uz-UZ")} dona`}
        />
        <KpiCard
          label="Kutilayotgan daromad"
          icon={<DollarSign className="w-4 h-4" />}
          value={
            <MoneyDisplay
              value={kpi.expectedRevenue}
              suffix=""
              className="text-2xl font-bold"
            />
          }
          tone="success"
        />
      </div>

      {/* Forecast chart */}
      <Card>
        <h3 className="text-sm font-semibold text-navy-900 mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-info-600" />
          Top mahsulotlar — forecast risk
        </h3>
        {chartData.length === 0 ? (
          <div className="text-center text-sm text-text-tertiary py-12">
            Forecast ma'lumoti yo'q
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="sku"
                tick={{ fontSize: 11 }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip
                formatter={(value: number, key: string) =>
                  key === "risk" ? `${value}%` : value
                }
              />
              <Bar dataKey="risk" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={
                      entry.risk >= 70
                        ? "#DC2626"
                        : entry.risk >= 50
                          ? "#F59E0B"
                          : "#2563EB"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Plan table */}
      <Card noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-cream-50 border-b border-border-default">
                <Th
                  label="Mahsulot"
                  sortKey="sku"
                  current={sort}
                  onSort={setSort}
                />
                <Th label="Holat" />
                <Th
                  label="Zaxira"
                  sortKey="stock"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th
                  label="Risk"
                  sortKey="risk"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th
                  label="Kutilgan talab"
                  sortKey="expected"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th
                  label="Tavsiya"
                  sortKey="recommended"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th
                  label="Reja"
                  sortKey="plan"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th
                  label="Daromad"
                  sortKey="revenue"
                  current={sort}
                  onSort={setSort}
                  align="right"
                />
                <Th label="" align="right" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <PlanRowView
                  key={row.sku}
                  row={row}
                  isOverridden={overrides[row.sku] != null}
                  onChangePlan={(qty) => setPlan(row.sku, qty)}
                  onReset={() => resetSku(row.sku)}
                  onApplyRecommended={() => setPlan(row.sku, row.recommended)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Rejani bekor qilish"
        description="Barcha o'zgartirilgan miqdorlar tavsiya etilgan qiymatga qaytariladi. Davom etamizmi?"
        confirmLabel="Bekor qilish"
        loading={false}
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
          toast.success("Reja tozalandi");
        }}
      />
    </div>
  );
}

// ---------- table row ----------

function PlanRowView({
  row,
  isOverridden,
  onChangePlan,
  onReset,
  onApplyRecommended,
}: {
  row: PlanRow;
  isOverridden: boolean;
  onChangePlan: (qty: number) => void;
  onReset: () => void;
  onApplyRecommended: () => void;
}) {
  const health = classifyHealth(row);
  const badge = HEALTH_BADGE[health];
  const riskTone =
    row.forecastRisk == null
      ? "text-text-tertiary"
      : row.forecastRisk >= 70
        ? "text-danger-600"
        : row.forecastRisk >= 50
          ? "text-warning-600"
          : "text-info-600";

  return (
    <tr className="border-b border-border-default last:border-b-0 hover:bg-cream-50/40 transition-colors">
      <td className="px-4 py-3">
        <div className="font-medium text-navy-900">{row.sku}</div>
        {row.forecastReason && (
          <div className="text-[11px] text-text-tertiary">{row.forecastReason}</div>
        )}
      </td>
      <td className="px-4 py-3">
        <Badge variant={badge.variant} className="text-[11px]">
          {badge.label}
        </Badge>
      </td>
      <td className="px-4 py-3 text-right font-mono">
        {row.daysRemaining != null
          ? `${row.daysRemaining} kun`
          : row.excessDays != null
            ? `+${row.excessDays} kun`
            : "—"}
      </td>
      <td className={`px-4 py-3 text-right font-mono font-semibold ${riskTone}`}>
        {row.forecastRisk != null ? `${row.forecastRisk}%` : "—"}
      </td>
      <td className="px-4 py-3 text-right font-mono">{row.expected}</td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={onApplyRecommended}
          className="font-mono text-blue-600 hover:underline"
          title="Bu qiymatni rejaga qo'llash"
        >
          {row.recommended}
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <Input
          type="number"
          min={0}
          step={10}
          value={row.plan}
          onChange={(e) =>
            onChangePlan(parseFloat(e.target.value || "0"))
          }
          className={`w-24 ml-auto text-right font-mono ${
            isOverridden ? "border-blue-600" : ""
          }`}
        />
      </td>
      <td className="px-4 py-3 text-right">
        <MoneyDisplay value={row.plannedRevenue} suffix="" />
      </td>
      <td className="px-4 py-3 text-right">
        {isOverridden ? (
          <button
            onClick={onReset}
            className="text-[11px] text-text-tertiary hover:text-danger-600 transition-colors"
            title="Tavsiya etilganga qaytarish"
          >
            Reset
          </button>
        ) : (
          <span className="text-[11px] text-text-tertiary">—</span>
        )}
      </td>
    </tr>
  );
}

interface ThProps {
  label: string;
  sortKey?: SortKey;
  current?: { key: SortKey; dir: "asc" | "desc" };
  onSort?: (s: { key: SortKey; dir: "asc" | "desc" }) => void;
  align?: "left" | "right";
}

function Th({ label, sortKey, current, onSort, align = "left" }: ThProps) {
  const sortable = !!sortKey && !!onSort;
  const isActive = sortable && current?.key === sortKey;
  const Icon =
    isActive && current?.dir === "asc" ? ChevronUp : isActive ? ChevronDown : null;

  return (
    <th
      className={`px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wide whitespace-nowrap ${
        align === "right" ? "text-right" : "text-left"
      } ${sortable ? "cursor-pointer select-none hover:text-navy-900" : ""}`}
      onClick={() => {
        if (!sortable || !sortKey || !onSort || !current) return;
        onSort({
          key: sortKey,
          dir: isActive && current.dir === "desc" ? "asc" : "desc",
        });
      }}
    >
      <span
        className={`inline-flex items-center gap-1 ${align === "right" ? "justify-end w-full" : ""}`}
      >
        {label}
        {Icon && <Icon className={`w-3 h-3 ${isActive ? "text-blue-600" : ""}`} />}
      </span>
    </th>
  );
}

// ---------- KPI ----------

function KpiCard({
  label,
  icon,
  value,
  tone = "default",
}: {
  label: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  tone?: "default" | "danger" | "success";
}) {
  const toneClass: Record<string, string> = {
    default: "text-navy-900",
    danger: "text-danger-600",
    success: "text-success-600",
  };
  return (
    <Card>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-text-tertiary">
        {icon}
        {label}
      </div>
      <div className={`mt-2 font-mono text-2xl font-bold ${toneClass[tone]}`}>
        {value}
      </div>
    </Card>
  );
}

// ---------- helpers ----------

function shortSku(sku: string): string {
  return sku.length > 16 ? `${sku.slice(0, 14)}…` : sku;
}
