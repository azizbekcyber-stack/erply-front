import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { ExpenseForm } from "./ExpenseForm";
import { toExpenseRequest } from "./expense-schema";
import { ApiError, useCreateExpenseMutation } from "../../../api";

export function ExpenseCreatePage() {
  const navigate = useNavigate();
  const create = useCreateExpenseMutation();

  return (
    <div className="p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" /> Orqaga
        </Button>
        <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
          Yangi xarajat
        </h1>
      </div>

      <ExpenseForm
        submitting={create.isPending}
        submitLabel="Saqlash"
        onCancel={() => navigate(-1)}
        onSubmit={(values) => {
          create.mutate(toExpenseRequest(values), {
            onSuccess: () => {
              toast.success("Saqlandi");
              navigate("/app/expenses");
            },
            onError: (e) =>
              toast.error(e instanceof ApiError ? e.message : "Saqlab bo'lmadi"),
          });
        }}
      />
    </div>
  );
}
