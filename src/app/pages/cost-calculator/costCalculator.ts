// Pure calculation + validation utilities. No React imports.

export type Material = {
  id: string;
  name: string;
  price: number;
  amount: number;
};

export type CostItem = {
  id: string;
  name: string;
  cost: number;
};

export type Labor = {
  workerCount: number;
  hourlyRate: number;
  hoursWorked: number;
};

export type Product = {
  name: string;
  quantity: number;
  materials: Material[];
  utilities: CostItem[];
  additionalCosts: CostItem[];
  labor: Labor;
};

export interface CostBreakdown {
  materialCost: number;
  utilityCost: number;
  additionalCost: number;
  laborCost: number;
  totalCost: number;
  costPerUnit: number;
}

/**
 * Coerce arbitrary user input into a non-negative finite number.
 * Empty strings, NaN, negative values all become 0.
 */
export function safeNumber(value: number | string | null | undefined): number {
  const n = typeof value === "number" ? value : parseFloat(String(value ?? ""));
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export function calcMaterialCost(materials: Material[]): number {
  return materials.reduce(
    (sum, m) => sum + safeNumber(m.price) * safeNumber(m.amount),
    0,
  );
}

export function calcCostItemTotal(items: CostItem[]): number {
  return items.reduce((sum, c) => sum + safeNumber(c.cost), 0);
}

export function calcLaborCost(labor: Labor): number {
  return (
    safeNumber(labor.workerCount) *
    safeNumber(labor.hourlyRate) *
    safeNumber(labor.hoursWorked)
  );
}

export function calcTotals(product: Product): CostBreakdown {
  const materialCost = calcMaterialCost(product.materials);
  const utilityCost = calcCostItemTotal(product.utilities);
  const additionalCost = calcCostItemTotal(product.additionalCosts);
  const laborCost = calcLaborCost(product.labor);
  const totalCost = materialCost + utilityCost + additionalCost + laborCost;
  const quantity = safeNumber(product.quantity);
  const costPerUnit = quantity > 0 ? totalCost / quantity : 0;
  return {
    materialCost,
    utilityCost,
    additionalCost,
    laborCost,
    totalCost,
    costPerUnit,
  };
}

/** New empty rows. */
export function createMaterial(): Material {
  return { id: newId(), name: "", price: 0, amount: 0 };
}

export function createCostItem(): CostItem {
  return { id: newId(), name: "", cost: 0 };
}

export function createEmptyProduct(): Product {
  return {
    name: "",
    quantity: 1,
    materials: [],
    utilities: [],
    additionalCosts: [],
    labor: { workerCount: 0, hourlyRate: 0, hoursWorked: 0 },
  };
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
