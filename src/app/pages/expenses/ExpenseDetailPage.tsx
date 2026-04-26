import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { ErrorState, LoadingState } from "../../components/ui/data-state";
import { ExpenseTypeBadge } from "../../components/expenses/ExpenseTypeBadge";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import { ConfirmDialog } from "../../components/expenses/ConfirmDialog";
import {
  ApiError,
  useDeleteExpenseMutation,
  useExpenseQuery,
} from "../../../api";
import { formatDate, formatDateTime } from "../../../lib/format";

export function ExpenseDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const expenseQuery = useExpenseQuery(id);
  const deleteMutation = useDeleteExpenseMutation();
  const [confirming, setConfirming] = useState(false);

  if (expenseQuery.isLoading) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <LoadingState />
      </div>
    );
  }

  if (expenseQuery.isError) {
    const status = (expenseQuery.error as ApiError | undefined)?.status;
    if (status === 404) {
      return (
        <div className="p-8 max-w-3xl mx-auto space-y-4">
          <Card className="text-center py-12">
            <div className="text-6xl mb-3">404</div>
            <div className="text-lg font-semibold text-navy-900">
              Yozuv topilmadi
            </div>
            <div className="text-sm text-text-tertiary mt-1">
              Bu yozuv o'chirilgan bo'lishi yoki mavjud bo'lmasligi mumkin.
            </div>
            <Button className="mt-4" onClick={() => navigate("/app/expenses")}>
              Ro'yxatga qaytish
            </Button>
          </Card>
        </div>
      );
    }
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <ErrorState
          title="Yuklab bo'lmadi"
          message={(expenseQuery.error as Error)?.message}
          onRetry={() => void expenseQuery.refetch()}
        />
      </div>
    );
  }

  const r = expenseQuery.data!;

  const handleDelete = () => {
    deleteMutation.mutate(r.id, {
      onSuccess: () => {
        toast.success("Yozuv o'chirildi");
        navigate("/app/expenses");
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "O'chirib bo'lmadi"),
    });
  };

  return (
    <div className="p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/app/expenses")}>
            <ArrowLeft className="w-4 h-4" /> Ro'yxat
          </Button>
          <div>
            <h1
              className="text-2xl font-bold text-navy-900"
              style={{ fontFamily: "Manrope" }}
            >
              {r.productName}
            </h1>
            <div className="text-sm text-text-tertiary mt-1">
              {formatDate(r.documentDate)} · <ExpenseTypeBadge type={r.expenseType} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate(`/app/expenses/${r.id}/edit`)}>
            <Pencil className="w-4 h-4" /> Tahrirlash
          </Button>
          <Button variant="danger" onClick={() => setConfirming(true)}>
            <Trash2 className="w-4 h-4" /> O'chirish
          </Button>
        </div>
      </div>

      <Card className="grid grid-cols-2 gap-4">
        <Field label="Kategoriya">{r.category ?? "—"}</Field>
        <Field label="Yetkazib beruvchi">{r.supplier ?? "—"}</Field>
        <Field label="O'lchov birligi">{r.unit}</Field>
        <Field label="Miqdor">
          <span className="font-mono">{r.quantity}</span>
        </Field>
        <Field label="Birlik narxi">
          <MoneyDisplay value={r.unitPrice} />
        </Field>
        <Field label="Jami summa">
          <MoneyDisplay value={r.totalAmount} className="text-base" />
        </Field>
        <Field label="Yaratgan">{r.createdBy}</Field>
        <Field label="Yaratilgan vaqt">{formatDateTime(r.createdAt)}</Field>
        {r.importBatchId && (
          <Field label="Import batch">
            <span className="font-mono text-xs">{r.importBatchId}</span>
          </Field>
        )}
      </Card>

      {r.description && (
        <Card>
          <div className="text-xs uppercase tracking-wide text-text-tertiary mb-2">
            Izoh
          </div>
          <div className="text-sm text-navy-900 whitespace-pre-wrap">
            {r.description}
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Yozuvni o'chirish"
        description={
          <span>
            <strong>{r.productName}</strong> yozuvini o'chirmoqchimisiz?
          </span>
        }
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-text-tertiary mb-1">
        {label}
      </div>
      <div className="text-sm font-medium text-navy-900">{children}</div>
    </div>
  );
}
