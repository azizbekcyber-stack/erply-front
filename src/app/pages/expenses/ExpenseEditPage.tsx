import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { ErrorState, LoadingState } from "../../components/ui/data-state";
import { ExpenseForm } from "./ExpenseForm";
import { toExpenseRequest, type ExpenseFormValues } from "./expense-schema";
import {
  ApiError,
  useExpenseQuery,
  useUpdateExpenseMutation,
} from "../../../api";

export function ExpenseEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const expenseQuery = useExpenseQuery(id);
  const update = useUpdateExpenseMutation();

  return (
    <div className="p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" /> Orqaga
        </Button>
        <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
          Tahrirlash
        </h1>
      </div>

      {expenseQuery.isLoading ? (
        <LoadingState />
      ) : expenseQuery.isError ? (
        <ErrorState
          title="Yuklab bo'lmadi"
          message={(expenseQuery.error as Error)?.message}
          onRetry={() => void expenseQuery.refetch()}
        />
      ) : (
        <ExpenseForm
          submitting={update.isPending}
          submitLabel="Saqlash"
          onCancel={() => navigate(-1)}
          defaultValues={toFormValues(expenseQuery.data!)}
          onSubmit={(values) => {
            if (!id) return;
            update.mutate(
              { id, payload: toExpenseRequest(values) },
              {
                onSuccess: () => {
                  toast.success("Saqlandi");
                  navigate(`/app/expenses/${id}`);
                },
                onError: (e) =>
                  toast.error(e instanceof ApiError ? e.message : "Saqlab bo'lmadi"),
              },
            );
          }}
        />
      )}
    </div>
  );
}

function toFormValues(r: NonNullable<ReturnType<typeof useExpenseQuery>["data"]>): ExpenseFormValues {
  return {
    documentDate: r.documentDate.slice(0, 10),
    expenseType: r.expenseType,
    productName: r.productName,
    category: r.category ?? "",
    unit: r.unit,
    quantity: r.quantity,
    unitPrice: r.unitPrice,
    supplier: r.supplier ?? "",
    description: r.description ?? "",
  };
}
