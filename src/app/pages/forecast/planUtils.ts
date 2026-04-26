// Pure planning helpers — no React, easy to unit-test.

import {
  classifyHealth,
  type InventoryProduct,
} from "../../data/dashboardProducts";

/** Recommended next-period order quantity for a SKU. */
export function recommendedQty(p: InventoryProduct): number {
  const health = classifyHealth(p);
  if (health === "excess") return 0; // don't reorder, sell down first

  // Base from stock pressure: fewer days remaining = larger reorder
  let base = 120;
  if (p.daysRemaining != null) {
    // Days <= 14 → ~620, 30 → 320, 45 → 0 (capped to base)
    base = Math.max(120, Math.round((45 - p.daysRemaining) * 20));
  }

  // Forecast-risk buffer
  if (p.forecastRisk != null) {
    if (p.forecastRisk >= 70) base *= 1.4;
    else if (p.forecastRisk >= 50) base *= 1.2;
  }

  // Profitable SKUs get priority
  if (p.margin != null && p.margin >= 35) base *= 1.15;

  // Round to nearest 10 for human-friendly numbers
  return Math.max(0, Math.round(base / 10) * 10);
}

/** Average monthly demand baseline (mock heuristic from current data). */
export function expectedDemand(p: InventoryProduct): number {
  // Use revenue / 1000 as a rough proxy when present, else fall back to qty
  if (p.revenue != null) {
    return Math.max(50, Math.round(p.revenue / 200_000));
  }
  return recommendedQty(p);
}

export interface PlanRow extends InventoryProduct {
  recommended: number;
  expected: number;
  /** User-overridden plan, defaults to recommended if absent. */
  plan: number;
  /** Estimated revenue of the planned batch (plan × unit price proxy). */
  plannedRevenue: number;
}

const UNIT_PRICE_PROXY = 100_000;

export function buildPlanRows(
  products: InventoryProduct[],
  overrides: Record<string, number>,
): PlanRow[] {
  return products.map((p) => {
    const recommended = recommendedQty(p);
    const expected = expectedDemand(p);
    const plan = overrides[p.sku] != null ? overrides[p.sku] : recommended;
    const plannedRevenue = plan * UNIT_PRICE_PROXY;
    return { ...p, recommended, expected, plan, plannedRevenue };
  });
}

export interface PlanKpi {
  totalProducts: number;
  highRisk: number;
  totalPlanQty: number;
  expectedRevenue: number;
}

export function computePlanKpi(rows: PlanRow[]): PlanKpi {
  return {
    totalProducts: rows.length,
    highRisk: rows.filter((r) => (r.forecastRisk ?? 0) >= 70).length,
    totalPlanQty: rows.reduce((s, r) => s + r.plan, 0),
    expectedRevenue: rows.reduce((s, r) => s + r.plannedRevenue, 0),
  };
}
