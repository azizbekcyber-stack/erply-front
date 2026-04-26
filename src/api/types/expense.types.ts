// Mirrors the /api/expenses contract from the Spring Boot backend exactly.

export type ExpenseType = "KIRIM" | "CHIQIM";

export interface ExpenseRecord {
  id: string;
  documentDate: string; // ISO date
  productName: string;
  category: string | null;
  unit: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  supplier: string | null;
  expenseType: ExpenseType;
  description: string | null;
  createdAt: string;
  createdBy: string;
  importBatchId: string | null;
}

export interface ExpenseRequest {
  documentDate: string;
  productName: string;
  category?: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  supplier?: string;
  expenseType: ExpenseType;
  description?: string;
}

export interface ExpenseFilters {
  from?: string;
  to?: string;
  expenseType?: ExpenseType;
  productName?: string;
  category?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
}

export interface ImportSummary {
  importBatchId: string;
  totalRows: number;
  successCount: number;
  failedCount: number;
  errors: ImportError[];
}

export interface CategorySummary {
  category: string;
  totalAmount: number;
  recordCount: number;
}

export interface ProductSummary {
  productName: string;
  totalQuantity: number;
  totalAmount: number;
}

export interface SummaryReport {
  totalIncome: number;
  totalExpense: number;
  byCategory: CategorySummary[];
  byProduct: ProductSummary[];
}
