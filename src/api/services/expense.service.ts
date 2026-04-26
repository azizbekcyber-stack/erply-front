import api, { EXPENSES_BASE_URL } from "../api";
import type {
  ExpenseFilters,
  ExpenseRecord,
  ExpenseRequest,
  ImportSummary,
  PageResponse,
  SummaryReport,
} from "../types";

export type UploadProgressHandler = (progress: number) => void;

const cfg = { baseURL: EXPENSES_BASE_URL } as const;

/** Drop undefined / null / empty-string params so we send a clean URL. */
function clean<T extends Record<string, unknown>>(input: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined || v === null || v === "") continue;
    out[k] = v;
  }
  return out;
}

export const expenseService = {
  list: async (
    filters: ExpenseFilters,
  ): Promise<PageResponse<ExpenseRecord>> => {
    const { sort, ...rest } = filters;
    const params: Record<string, unknown> = { ...rest };
    if (sort) {
      const [sortField, sortDir] = sort.split(",");
      if (sortField) params.sort = sortField;
      if (sortDir) params.direction = sortDir;
    }
    const { data } = await api.get<PageResponse<ExpenseRecord>>("/expenses", {
      ...cfg,
      params: clean(params),
    });
    return data;
  },

  getById: async (id: string): Promise<ExpenseRecord> => {
    const { data } = await api.get<ExpenseRecord>(`/expenses/${id}`, cfg);
    return data;
  },

  create: async (payload: ExpenseRequest): Promise<ExpenseRecord> => {
    const { data } = await api.post<ExpenseRecord>("/expenses", payload, cfg);
    return data;
  },

  update: async (
    id: string,
    payload: ExpenseRequest,
  ): Promise<ExpenseRecord> => {
    const { data } = await api.put<ExpenseRecord>(
      `/expenses/${id}`,
      payload,
      cfg,
    );
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/expenses/${id}`, cfg);
  },

  importExcel: async (
    file: File,
    onUploadProgress?: UploadProgressHandler,
  ): Promise<ImportSummary> => {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post<ImportSummary>(
      "/expenses/import",
      form,
      {
        ...cfg,
        // Let the browser set Content-Type with the multipart boundary.
        headers: { "Content-Type": undefined as unknown as string },
        onUploadProgress: onUploadProgress
          ? (e) => {
              if (!e.total) return;
              onUploadProgress(Math.round((e.loaded / e.total) * 100));
            }
          : undefined,
      },
    );
    return data;
  },

  downloadTemplate: async (): Promise<Blob> => {
    // Binary response — interceptor only unwraps when the body has the
    // {success, data} envelope shape, so a Blob passes through untouched.
    const { data } = await api.get<Blob>("/expenses/import/template", {
      ...cfg,
      responseType: "blob",
    });
    return data;
  },

  getSummary: async (
    filters: Pick<ExpenseFilters, "from" | "to">,
  ): Promise<SummaryReport> => {
    const { data } = await api.get<SummaryReport>(
      "/expenses/report/summary",
      { ...cfg, params: clean(filters) },
    );
    return data;
  },
};
