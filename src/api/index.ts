// Barrel for the API layer. Components should import hooks from here:
//   import { useKpiSummaryQuery } from "@/api";

export * from "./types";
export { QueryProvider } from "./QueryProvider";

// Hooks (the only API surface intended for components)
export * from "./hooks/useAuthQuery";
export * from "./hooks/useFactoryQuery";
export * from "./hooks/useWorkOrderQuery";
export * from "./hooks/useCostQuery";
export * from "./hooks/useDefectQuery";
export * from "./hooks/useKpiQuery";
export * from "./hooks/useUploadQuery";
export * from "./hooks/useExpenseQuery";

// Re-export the ApiError so error handlers can do `instanceof ApiError`
export { ApiError, setUnauthorizedHandler } from "./api";
