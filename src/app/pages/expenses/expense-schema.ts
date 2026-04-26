import { z } from "zod";
import type { ExpenseRequest } from "../../../api";

export const expenseFormSchema = z.object({
  documentDate: z.string().min(1, "Sana majburiy"),
  expenseType: z.enum(["KIRIM", "CHIQIM"], {
    errorMap: () => ({ message: "Operatsiya turini tanlang" }),
  }),
  productName: z.string().trim().min(1, "Tovar nomini kiriting"),
  category: z
    .string()
    .trim()
    .max(100, "100 belgidan oshmasin")
    .optional()
    .or(z.literal("")),
  unit: z.string().trim().min(1, "O'lchov birligini tanlang"),
  quantity: z
    .number({ invalid_type_error: "Raqam kiriting" })
    .positive("Miqdor 0 dan katta bo'lishi kerak"),
  unitPrice: z
    .number({ invalid_type_error: "Raqam kiriting" })
    .min(0, "Manfiy bo'lmasin"),
  supplier: z
    .string()
    .trim()
    .max(120, "120 belgidan oshmasin")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .max(500, "500 belgidan oshmasin")
    .optional()
    .or(z.literal("")),
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

/** Strip empty optional fields before sending to the API. */
export function toExpenseRequest(values: ExpenseFormValues): ExpenseRequest {
  return {
    documentDate: values.documentDate,
    expenseType: values.expenseType,
    productName: values.productName,
    unit: values.unit,
    quantity: values.quantity,
    unitPrice: values.unitPrice,
    category: values.category ? values.category : undefined,
    supplier: values.supplier ? values.supplier : undefined,
    description: values.description ? values.description : undefined,
  };
}

export const COMMON_UNITS = ["dona", "kg", "litr", "m", "quti"] as const;
export type CommonUnit = (typeof COMMON_UNITS)[number];
