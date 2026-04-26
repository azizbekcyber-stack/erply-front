import { useCallback, useEffect, useRef, useState } from "react";
import type { InventoryProduct } from "./dashboardProducts";

const STORAGE_KEY = "qatra.userProducts.v1";

/** Form input for creating a new product. */
export interface UserProductInput {
  sku: string;
  daysRemaining?: number | null;
  excessDays?: number | null;
  forecastRisk?: number | null;
  forecastReason?: string | null;
  margin?: number | null;
  revenue?: number | null;
}

/** Stored shape — same as InventoryProduct plus origin marker. */
export interface UserProduct extends InventoryProduct {
  isUserCreated: true;
  createdAt: number;
}

interface UseUserProductsResult {
  userProducts: UserProduct[];
  addProduct: (input: UserProductInput) => { ok: boolean; error?: string };
  removeProduct: (sku: string) => void;
  clearAll: () => void;
}

export function useUserProducts(
  existingSkus: ReadonlySet<string>,
): UseUserProductsResult {
  const [products, setProducts] = useState<UserProduct[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as UserProduct[];
      if (Array.isArray(parsed)) setProducts(parsed);
    } catch {
      /* ignore corrupt */
    }
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      /* ignore quota */
    }
  }, [products]);

  const addProduct = useCallback(
    (input: UserProductInput): { ok: boolean; error?: string } => {
      const sku = input.sku.trim();
      if (!sku) return { ok: false, error: "Nomi bo'sh bo'lmasin" };

      const isDup =
        existingSkus.has(sku) ||
        products.some((p) => p.sku.toLowerCase() === sku.toLowerCase());
      if (isDup) {
        return { ok: false, error: "Bu nomli mahsulot allaqachon mavjud" };
      }

      const product: UserProduct = {
        sku,
        daysRemaining: input.daysRemaining ?? null,
        stockoutTrend: null,
        excessDays: input.excessDays ?? null,
        excessTrend: null,
        forecastRisk: input.forecastRisk ?? null,
        forecastReason: input.forecastReason?.trim() || null,
        margin: input.margin ?? null,
        revenue: input.revenue ?? null,
        isUserCreated: true,
        createdAt: Date.now(),
      };
      setProducts((prev) => [product, ...prev]);
      return { ok: true };
    },
    [existingSkus, products],
  );

  const removeProduct = useCallback((sku: string) => {
    setProducts((prev) => prev.filter((p) => p.sku !== sku));
  }, []);

  const clearAll = useCallback(() => setProducts([]), []);

  return { userProducts: products, addProduct, removeProduct, clearAll };
}
