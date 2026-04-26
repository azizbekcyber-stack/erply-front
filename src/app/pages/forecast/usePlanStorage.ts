import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "qatra.forecastPlan.v1";

export type PlanOverrides = Record<string, number>;

interface UsePlanStorage {
  overrides: PlanOverrides;
  setPlan: (sku: string, qty: number) => void;
  resetSku: (sku: string) => void;
  resetAll: () => void;
}

/**
 * Persists per-SKU plan overrides to localStorage. Hydrates once on mount.
 * Saves on every change.
 */
export function usePlanStorage(): UsePlanStorage {
  const [overrides, setOverrides] = useState<PlanOverrides>({});
  const hydrated = useRef(false);

  // Load
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as PlanOverrides;
      if (parsed && typeof parsed === "object") setOverrides(parsed);
    } catch {
      /* ignore */
    }
  }, []);

  // Save
  useEffect(() => {
    if (!hydrated.current) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      /* ignore quota */
    }
  }, [overrides]);

  const setPlan = useCallback((sku: string, qty: number) => {
    setOverrides((prev) => ({ ...prev, [sku]: Math.max(0, Math.round(qty)) }));
  }, []);

  const resetSku = useCallback((sku: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[sku];
      return next;
    });
  }, []);

  const resetAll = useCallback(() => setOverrides({}), []);

  return { overrides, setPlan, resetSku, resetAll };
}
