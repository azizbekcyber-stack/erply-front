// Single source of truth for the dashboard SKU lists.
// Both the Dashboard Top-5 grid AND the Ombor (Inventory) page read from here.
// Mock data for the prototype — replace with API responses when wired.

export interface StockoutEntry {
  sku: string;
  days: number;
  trend: number;
}

export interface ExcessEntry {
  sku: string;
  days: number;
  trend: number;
}

export interface ForecastRiskEntry {
  sku: string;
  risk: number;
  reason: string;
}

export interface ProfitabilityEntry {
  sku: string;
  margin: number;
  revenue: number;
}

export const stockouts: StockoutEntry[] = [
  { sku: "Polo Klassik Ko'k M", days: 14, trend: -20 },
  { sku: "T-Shirt Basic Oq L", days: 18, trend: -15 },
  { sku: "Hoodie Bolalar Qora S", days: 21, trend: -10 },
  { sku: "Ko'ylak Kanvas Oq M", days: 25, trend: -8 },
  { sku: "Trener Sport Ko'k L", days: 28, trend: -5 },
];

export const excess: ExcessEntry[] = [
  { sku: "Shapka Qish Qizil", days: 180, trend: +15 },
  { sku: "Sharif Klassik", days: 145, trend: +12 },
  { sku: "Qo'lqop Teri", days: 120, trend: +8 },
  { sku: "Belt Charm", days: 98, trend: +5 },
  { sku: "Sumka Kichik", days: 87, trend: +3 },
];

export const forecastRisk: ForecastRiskEntry[] = [
  { sku: "Polo Klassik Ko'k M", risk: 87, reason: "Talab o'zgaruvchan" },
  { sku: "T-Shirt Basic Oq L", risk: 76, reason: "Mavsum o'tmoqda" },
  { sku: "Hoodie Sport", risk: 65, reason: "Yangi raqib" },
  { sku: "Ko'ylak Charm", risk: 54, reason: "Narx bosimi" },
  { sku: "Trener Klassik", risk: 43, reason: "Xom ashyo risk" },
];

export const profitability: ProfitabilityEntry[] = [
  { sku: "Polo Klassik Ko'k M", margin: 38, revenue: 48_500_000 },
  { sku: "Hoodie Bolalar Qora S", margin: 35, revenue: 42_300_000 },
  { sku: "T-Shirt Basic Oq L", margin: 32, revenue: 51_200_000 },
  { sku: "Ko'ylak Kanvas Oq M", margin: 30, revenue: 38_700_000 },
  { sku: "Trener Sport Ko'k L", margin: 28, revenue: 33_900_000 },
];

/**
 * Per-SKU consolidated record — one row per unique product across every
 * dashboard category. Inventory uses this to render a single card per SKU
 * with every signal we know about it.
 */
export interface InventoryProduct {
  sku: string;
  daysRemaining: number | null;
  stockoutTrend: number | null;
  excessDays: number | null;
  excessTrend: number | null;
  forecastRisk: number | null;
  forecastReason: string | null;
  margin: number | null;
  revenue: number | null;
}

export type StockHealth = "stockout" | "excess" | "healthy";

export function classifyHealth(p: InventoryProduct): StockHealth {
  if (p.daysRemaining != null && p.daysRemaining <= 30) return "stockout";
  if (p.excessDays != null && p.excessDays >= 60) return "excess";
  return "healthy";
}

export function buildInventoryCatalog(): InventoryProduct[] {
  const map = new Map<string, InventoryProduct>();

  const ensure = (sku: string): InventoryProduct => {
    let item = map.get(sku);
    if (!item) {
      item = {
        sku,
        daysRemaining: null,
        stockoutTrend: null,
        excessDays: null,
        excessTrend: null,
        forecastRisk: null,
        forecastReason: null,
        margin: null,
        revenue: null,
      };
      map.set(sku, item);
    }
    return item;
  };

  for (const s of stockouts) {
    const item = ensure(s.sku);
    item.daysRemaining = s.days;
    item.stockoutTrend = s.trend;
  }
  for (const e of excess) {
    const item = ensure(e.sku);
    item.excessDays = e.days;
    item.excessTrend = e.trend;
  }
  for (const f of forecastRisk) {
    const item = ensure(f.sku);
    item.forecastRisk = f.risk;
    item.forecastReason = f.reason;
  }
  for (const p of profitability) {
    const item = ensure(p.sku);
    item.margin = p.margin;
    item.revenue = p.revenue;
  }

  return [...map.values()];
}
