import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  DollarSign,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { EmptyState } from "../components/ui/data-state";
import { ConfirmDialog } from "../components/expenses/ConfirmDialog";
import { MoneyDisplay } from "../components/expenses/MoneyDisplay";
import {
  buildInventoryCatalog,
  classifyHealth,
  type InventoryProduct,
  type StockHealth,
} from "../data/dashboardProducts";
import { useUserProducts } from "../data/userProducts";
import { AddProductDialog } from "./inventory/AddProductDialog";

type Filter = "all" | "stockout" | "excess" | "risk" | "healthy";
type Sort = "name" | "stock" | "risk" | "margin" | "revenue";

export function InventoryPage() {
  const builtIn = useMemo(() => buildInventoryCatalog(), []);
  const builtInSkus = useMemo(
    () => new Set(builtIn.map((p) => p.sku.toLowerCase())),
    [builtIn],
  );
  const { userProducts, addProduct, removeProduct } = useUserProducts(
    builtInSkus,
  );

  const products = useMemo(
    () => [...userProducts, ...builtIn],
    [userProducts, builtIn],
  );

  const userSkus = useMemo(
    () => new Set(userProducts.map((p) => p.sku)),
    [userProducts],
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("stock");
  const [active, setActive] = useState<InventoryProduct | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = products;

    if (search) {
      list = list.filter((p) =>
        p.sku.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (filter !== "all") {
      list = list.filter((p) => {
        if (filter === "risk") return (p.forecastRisk ?? 0) >= 70;
        if (filter === "healthy") return classifyHealth(p) === "healthy";
        return classifyHealth(p) === filter;
      });
    }

    return [...list].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.sku.localeCompare(b.sku);
        case "stock":
          // Lower daysRemaining = more urgent → first
          return (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999);
        case "risk":
          return (b.forecastRisk ?? 0) - (a.forecastRisk ?? 0);
        case "margin":
          return (b.margin ?? 0) - (a.margin ?? 0);
        case "revenue":
          return (b.revenue ?? 0) - (a.revenue ?? 0);
      }
    });
  }, [products, search, filter, sort]);

  const kpi = useMemo(() => {
    const stockoutCount = products.filter(
      (p) => classifyHealth(p) === "stockout",
    ).length;
    const excessCount = products.filter(
      (p) => classifyHealth(p) === "excess",
    ).length;
    const margins = products
      .map((p) => p.margin)
      .filter((m): m is number => m != null);
    const avgMargin =
      margins.length > 0 ? margins.reduce((a, b) => a + b, 0) / margins.length : 0;
    const totalRevenue = products
      .map((p) => p.revenue ?? 0)
      .reduce((a, b) => a + b, 0);
    return {
      total: products.length,
      stockoutCount,
      excessCount,
      avgMargin,
      totalRevenue,
    };
  }, [products]);

  return (
    <div className="p-8 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-3xl font-bold text-navy-900"
            style={{ fontFamily: "Manrope" }}
          >
            Ombor
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            Mahsulotlar — zaxira, prognoz va marja
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" /> Yangi mahsulot
        </Button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="Mahsulotlar"
          icon={<Package className="w-4 h-4" />}
          value={String(kpi.total)}
        />
        <KpiCard
          label="Tugab qolayotgan"
          icon={<AlertTriangle className="w-4 h-4" />}
          value={String(kpi.stockoutCount)}
          tone={kpi.stockoutCount > 0 ? "danger" : "default"}
        />
        <KpiCard
          label="Ortiqcha zaxira"
          icon={<Package className="w-4 h-4" />}
          value={String(kpi.excessCount)}
          tone={kpi.excessCount > 0 ? "warning" : "default"}
        />
        <KpiCard
          label="O'rtacha marja"
          icon={<DollarSign className="w-4 h-4" />}
          value={`${kpi.avgMargin.toFixed(1)}%`}
          tone="success"
        />
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Qidiruv
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SKU nomi…"
                className="pl-9"
              />
            </div>
          </div>

          <FilterTabs
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Hammasi" },
              { value: "stockout", label: "Tugayapti" },
              { value: "excess", label: "Ortiqcha" },
              { value: "risk", label: "Risk yuqori" },
              { value: "healthy", label: "Sog'lom" },
            ]}
          />

          <FilterTabs
            value={sort}
            onChange={setSort}
            label="Tartiblash"
            options={[
              { value: "stock", label: "Zaxira" },
              { value: "risk", label: "Risk" },
              { value: "margin", label: "Marja" },
              { value: "revenue", label: "Daromad" },
              { value: "name", label: "Nomi" },
            ]}
          />
        </div>
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Mahsulot topilmadi"
          message="Filtrni o'zgartirib qayta urinib ko'ring."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" /> Yangi mahsulot
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <ProductCard
              key={p.sku}
              product={p}
              isUserCreated={userSkus.has(p.sku)}
              onClick={() => setActive(p)}
              onDelete={() => setConfirmRemove(p.sku)}
            />
          ))}
        </div>
      )}

      <ProductDetailDialog
        product={active}
        isUserCreated={active ? userSkus.has(active.sku) : false}
        onClose={() => setActive(null)}
        onDelete={() => {
          if (active) setConfirmRemove(active.sku);
        }}
      />

      <AddProductDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={addProduct}
      />

      <ConfirmDialog
        open={confirmRemove !== null}
        onOpenChange={(o) => !o && setConfirmRemove(null)}
        title="Mahsulotni o'chirish"
        description={
          confirmRemove && (
            <span>
              <strong>{confirmRemove}</strong> mahsulotini o'chirmoqchimisiz?
            </span>
          )
        }
        loading={false}
        onConfirm={() => {
          if (confirmRemove) {
            removeProduct(confirmRemove);
            toast.success("Mahsulot o'chirildi");
            if (active && active.sku === confirmRemove) setActive(null);
          }
          setConfirmRemove(null);
        }}
      />
    </div>
  );
}

// ---------- card ----------

const HEALTH_BADGE: Record<
  StockHealth,
  { variant: "danger" | "warning" | "success"; label: string }
> = {
  stockout: { variant: "danger", label: "Tugayapti" },
  excess: { variant: "warning", label: "Ortiqcha" },
  healthy: { variant: "success", label: "Sog'lom" },
};

function ProductCard({
  product,
  isUserCreated,
  onClick,
  onDelete,
}: {
  product: InventoryProduct;
  isUserCreated: boolean;
  onClick: () => void;
  onDelete: () => void;
}) {
  const health = classifyHealth(product);
  const badge = HEALTH_BADGE[health];
  const stockMeter =
    product.daysRemaining != null
      ? Math.max(0, Math.min(100, (product.daysRemaining / 30) * 100))
      : product.excessDays != null
        ? Math.max(0, Math.min(100, (product.excessDays / 180) * 100))
        : null;
  const meterColor =
    health === "stockout"
      ? "bg-danger-600"
      : health === "excess"
        ? "bg-warning-600"
        : "bg-success-600";

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="group text-left bg-card border border-border-default rounded-[14px] p-4 hover:shadow-[0_4px_6px_-1px_rgba(11,31,58,0.08)] hover:border-blue-600 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0 flex items-center gap-2">
          <div className="text-base font-semibold text-navy-900 truncate">
            {product.sku}
          </div>
          {isUserCreated && (
            <Badge variant="info" className="text-[10px] shrink-0">
              <Sparkles className="w-3 h-3" /> Yangi
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Badge variant={badge.variant} className="text-[11px]">
            {badge.label}
          </Badge>
          {isUserCreated && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 rounded-[6px] text-text-tertiary hover:text-danger-600 hover:bg-cream-50 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="O'chirish"
              title="O'chirish"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2 mb-3">
        {product.daysRemaining != null && (
          <Row
            label="Zaxira"
            value={`${product.daysRemaining} kun`}
            trend={product.stockoutTrend}
            invertTrend
          />
        )}
        {product.excessDays != null && (
          <Row
            label="Ortiqcha"
            value={`${product.excessDays} kun`}
            trend={product.excessTrend}
            invertTrend
          />
        )}
        {product.forecastRisk != null && (
          <Row
            label="Forecast risk"
            value={`${product.forecastRisk}%`}
            valueClass={
              product.forecastRisk >= 70
                ? "text-danger-600"
                : product.forecastRisk >= 50
                  ? "text-warning-600"
                  : "text-info-600"
            }
          />
        )}
        {product.margin != null && (
          <Row
            label="Marja"
            value={`${product.margin}%`}
            valueClass="text-success-600"
          />
        )}
        {product.revenue != null && (
          <Row
            label="Daromad"
            value={
              <MoneyDisplay
                value={product.revenue}
                suffix=""
                className="text-sm"
              />
            }
          />
        )}
      </div>

      {stockMeter != null && (
        <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${meterColor}`}
            style={{ width: `${stockMeter}%` }}
          />
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  valueClass = "text-navy-900",
  trend,
  invertTrend = false,
}: {
  label: string;
  value: React.ReactNode;
  valueClass?: string;
  trend?: number | null;
  /** True when "down" is good (e.g. excess days or stockout days). */
  invertTrend?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-text-tertiary">{label}</span>
      <span className={`flex items-center gap-1 font-mono font-semibold ${valueClass}`}>
        {value}
        {trend != null && trend !== 0 && (
          <TrendBadge value={trend} invert={invertTrend} />
        )}
      </span>
    </div>
  );
}

function TrendBadge({ value, invert }: { value: number; invert: boolean }) {
  const up = value > 0;
  const good = invert ? !up : up;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] ${good ? "text-success-600" : "text-danger-600"}`}
    >
      <Icon className="w-3 h-3" />
      {Math.abs(value)}%
    </span>
  );
}

// ---------- KPI card ----------

function KpiCard({
  label,
  icon,
  value,
  tone = "default",
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  tone?: "default" | "danger" | "warning" | "success";
}) {
  const toneClass: Record<string, string> = {
    default: "text-navy-900",
    danger: "text-danger-600",
    warning: "text-warning-600",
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

// ---------- filter pill group ----------

function FilterTabs<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label?: string;
}) {
  return (
    <div>
      {label && (
        <label className="block text-xs font-medium text-text-secondary mb-1">
          {label}
        </label>
      )}
      <div className="flex gap-1 bg-cream-50 p-1 rounded-[8px]">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-all ${
              value === opt.value
                ? "bg-card text-navy-900 shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]"
                : "text-text-secondary hover:text-navy-900"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- detail dialog ----------

function ProductDetailDialog({
  product,
  isUserCreated,
  onClose,
  onDelete,
}: {
  product: InventoryProduct | null;
  isUserCreated: boolean;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <Dialog open={product !== null} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-lg">
        {product && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {product.sku}
                <Badge
                  variant={HEALTH_BADGE[classifyHealth(product)].variant}
                  className="text-[11px]"
                >
                  {HEALTH_BADGE[classifyHealth(product)].label}
                </Badge>
                {isUserCreated && (
                  <Badge variant="info" className="text-[10px]">
                    <Sparkles className="w-3 h-3" /> Yangi
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription>
                Dashboard signallari bo'yicha to'liq ma'lumot
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-3">
              <Stat
                icon={<Package className="w-3.5 h-3.5" />}
                label="Zaxira (kun)"
                value={
                  product.daysRemaining != null
                    ? `${product.daysRemaining}`
                    : "—"
                }
              />
              <Stat
                icon={<Package className="w-3.5 h-3.5" />}
                label="Ortiqcha (kun)"
                value={product.excessDays != null ? `${product.excessDays}` : "—"}
              />
              <Stat
                icon={<TrendingUp className="w-3.5 h-3.5" />}
                label="Forecast risk"
                value={
                  product.forecastRisk != null
                    ? `${product.forecastRisk}%`
                    : "—"
                }
              />
              <Stat
                icon={<DollarSign className="w-3.5 h-3.5" />}
                label="Marja"
                value={product.margin != null ? `${product.margin}%` : "—"}
              />
              <Stat
                icon={<DollarSign className="w-3.5 h-3.5" />}
                label="Daromad"
                value={
                  product.revenue != null ? (
                    <MoneyDisplay value={product.revenue} suffix="" />
                  ) : (
                    "—"
                  )
                }
                wide
              />
            </div>

            {product.forecastReason && (
              <div className="bg-info-100/40 border border-info-100 rounded-[10px] p-3">
                <div className="text-[11px] uppercase tracking-wide text-info-600 mb-1">
                  Forecast sababi
                </div>
                <div className="text-sm text-navy-900">
                  {product.forecastReason}
                </div>
              </div>
            )}

            {isUserCreated && (
              <div className="flex justify-end pt-2 border-t border-border-default">
                <Button variant="danger" size="sm" onClick={onDelete}>
                  <Trash2 className="w-4 h-4" /> Mahsulotni o'chirish
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({
  icon,
  label,
  value,
  wide,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`bg-cream-50 rounded-[10px] p-3 ${wide ? "col-span-2" : ""}`}
    >
      <div className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-text-tertiary">
        {icon}
        {label}
      </div>
      <div className="mt-1 font-mono text-base font-bold text-navy-900">
        {value}
      </div>
    </div>
  );
}
