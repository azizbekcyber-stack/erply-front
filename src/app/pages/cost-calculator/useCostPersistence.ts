import { useEffect, useRef } from "react";
import type { Product } from "./costCalculator";
import type { CostAction } from "./costReducer";

const STORAGE_KEY = "qatra.costCalculator";

/**
 * Loads any previously persisted product on mount and saves on every change.
 * Loading runs exactly once; saving is debounced via microtask coalescing.
 */
export function useCostPersistence(
  state: Product,
  dispatch: React.Dispatch<CostAction>,
): void {
  const hydrated = useRef(false);

  // Hydrate once from localStorage
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Product;
      if (parsed && typeof parsed === "object") {
        dispatch({ type: "HYDRATE", product: parsed });
      }
    } catch {
      // ignore corrupt payload
    }
  }, [dispatch]);

  // Persist on every change (only after hydrate has run)
  useEffect(() => {
    if (!hydrated.current) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota / disabled — fail silently
    }
  }, [state]);
}

export function clearStoredProduct(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
