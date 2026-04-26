import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import type { ExpenseFilters, ExpenseType } from "../../../api";

const DEFAULT_PAGE = 0;
const DEFAULT_SIZE = 25;
// We intentionally do NOT default a sort field here — the backend is free
// to apply its own ordering. We only send `sort` when the user explicitly
// clicks a sortable column header (which writes it into the URL).

/**
 * URL is the single source of truth for the list page filter state.
 * - Search params are kept in sync with the filters object.
 * - Returned `setFilters` patches the URL; React Query then refetches because
 *   the filter shape is part of the query key.
 */
export function useExpenseFiltersFromUrl(): {
  filters: ExpenseFilters;
  setFilters: (patch: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
} {
  const [params, setParams] = useSearchParams();

  const filters: ExpenseFilters = useMemo(() => {
    const expenseType = params.get("expenseType");
    return {
      from: params.get("from") || undefined,
      to: params.get("to") || undefined,
      expenseType:
        expenseType === "KIRIM" || expenseType === "CHIQIM"
          ? (expenseType as ExpenseType)
          : undefined,
      productName: params.get("productName") || undefined,
      category: params.get("category") || undefined,
      page: Number(params.get("page") ?? DEFAULT_PAGE),
      size: Number(params.get("size") ?? DEFAULT_SIZE),
      sort: params.get("sort") || undefined,
    };
  }, [params]);

  const setFilters = useCallback(
    (patch: Partial<ExpenseFilters>) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        // If anything filter-related changes, reset to page 0 unless caller
        // explicitly provided a page in the patch.
        const filterFieldsTouched = Object.keys(patch).some((k) =>
          ["from", "to", "expenseType", "productName", "category", "size", "sort"].includes(k),
        );
        if (filterFieldsTouched && patch.page === undefined) {
          next.set("page", "0");
        }
        for (const [k, v] of Object.entries(patch)) {
          if (v === undefined || v === null || v === "") next.delete(k);
          else next.set(k, String(v));
        }
        return next;
      });
    },
    [setParams],
  );

  const resetFilters = useCallback(() => {
    setParams(new URLSearchParams());
  }, [setParams]);

  return { filters, setFilters, resetFilters };
}
