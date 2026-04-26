import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { expenseService, type UploadProgressHandler } from "../services/expense.service";
import type {
  ExpenseFilters,
  ExpenseRecord,
  ExpenseRequest,
  ImportSummary,
  PageResponse,
  SummaryReport,
} from "../types";

type SummaryFilters = Pick<ExpenseFilters, "from" | "to">;

export const expenseKeys = {
  all: ["expenses"] as const,
  lists: () => [...expenseKeys.all, "list"] as const,
  list: (filters: ExpenseFilters) =>
    [...expenseKeys.lists(), filters] as const,
  details: () => [...expenseKeys.all, "detail"] as const,
  detail: (id: string) => [...expenseKeys.details(), id] as const,
  summary: (filters: SummaryFilters) =>
    [...expenseKeys.all, "summary", filters] as const,
};

export const useExpensesQuery = (filters: ExpenseFilters) =>
  useQuery<PageResponse<ExpenseRecord>>({
    queryKey: expenseKeys.list(filters),
    queryFn: () => expenseService.list(filters),
    placeholderData: (prev) => prev, // keep previous page while paginating
  });

export const useExpenseQuery = (id: string | undefined) =>
  useQuery<ExpenseRecord>({
    queryKey: expenseKeys.detail(id ?? ""),
    queryFn: () => expenseService.getById(id as string),
    enabled: !!id,
  });

export const useCreateExpenseMutation = () => {
  const qc = useQueryClient();
  return useMutation<ExpenseRecord, Error, ExpenseRequest>({
    mutationFn: (payload) => expenseService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.lists() });
      qc.invalidateQueries({ queryKey: [...expenseKeys.all, "summary"] });
    },
  });
};

export const useUpdateExpenseMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    ExpenseRecord,
    Error,
    { id: string; payload: ExpenseRequest }
  >({
    mutationFn: ({ id, payload }) => expenseService.update(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: expenseKeys.lists() });
      qc.invalidateQueries({ queryKey: expenseKeys.detail(id) });
      qc.invalidateQueries({ queryKey: [...expenseKeys.all, "summary"] });
    },
  });
};

export const useDeleteExpenseMutation = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) => expenseService.remove(id),
    onSuccess: (_void, id) => {
      qc.invalidateQueries({ queryKey: expenseKeys.lists() });
      qc.removeQueries({ queryKey: expenseKeys.detail(id) });
      qc.invalidateQueries({ queryKey: [...expenseKeys.all, "summary"] });
    },
  });
};

export const useImportExcelMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    ImportSummary,
    Error,
    { file: File; onUploadProgress?: UploadProgressHandler }
  >({
    mutationFn: ({ file, onUploadProgress }) =>
      expenseService.importExcel(file, onUploadProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.all });
    },
  });
};

export const useDownloadTemplateMutation = () =>
  useMutation<Blob, Error, void>({
    mutationFn: () => expenseService.downloadTemplate(),
  });

export const useSummaryQuery = (filters: SummaryFilters) =>
  useQuery<SummaryReport>({
    queryKey: expenseKeys.summary(filters),
    queryFn: () => expenseService.getSummary(filters),
  });
