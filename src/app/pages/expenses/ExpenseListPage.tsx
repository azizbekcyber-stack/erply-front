import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Plus, Upload, BarChart3, Eye, Pencil, Trash2, RotateCcw } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { EmptyState } from "../../components/ui/data-state";
import { DataTable, type DataTableColumn } from "../../components/expenses/DataTable";
import { ExpenseTypeBadge } from "../../components/expenses/ExpenseTypeBadge";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import { ConfirmDialog } from "../../components/expenses/ConfirmDialog";
import { DateRangePicker } from "../../components/expenses/DateRangePicker";
import {
  ApiError,
  useDeleteExpenseMutation,
  useExpensesQuery,
  useSummaryQuery,
  type ExpenseRecord,
  type ExpenseType,
} from "../../../api";
import { formatDate } from "../../../lib/format";
import { useExpenseFiltersFromUrl } from "./useExpenseFiltersFromUrl";
import { useDebouncedValue } from "./useDebouncedValue";

export function ExpenseListPage() {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useExpenseFiltersFromUrl();
  const deleteMutation = useDeleteExpenseMutation();
  const [toDelete, setToDelete] = useState<ExpenseRecord | null>(null);

  // Local debounced text inputs that mirror URL state
  const [productInput, setProductInput] = useState(filters.productName ?? "");
  const [categoryInput, setCategoryInput] = useState(filters.category ?? "");
  const debouncedProduct = useDebouncedValue(productInput, 350);
  const debouncedCategory = useDebouncedValue(categoryInput, 350);

  useEffect(() => {
    if ((filters.productName ?? "") !== debouncedProduct) {
      setFilters({ productName: debouncedProduct || undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedProduct]);

  useEffect(() => {
    if ((filters.category ?? "") !== debouncedCategory) {
      setFilters({ category: debouncedCategory || undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCategory]);

  const expensesQuery = useExpensesQuery(filters);
  const summaryQuery = useSummaryQuery({ from: filters.from, to: filters.to });

  const balance =
    (summaryQuery.data?.totalIncome ?? 0) - (summaryQuery.data?.totalExpense ?? 0);

  const columns: DataTableColumn<ExpenseRecord>[] = [
    {
      key: "documentDate",
      header: "Sana",
      sortKey: "documentDate",
      cell: (r) => formatDate(r.documentDate),
    },
    { key: "productName", header: "Tovar", sortKey: "productName", cell: (r) => r.productName },
    {
      key: "category",
      header: "Kategoriya",
      sortKey: "category",
      cell: (r) => r.category ?? <span className="text-text-tertiary">—</span>,
    },
    { key: "unit", header: "Birlik", cell: (r) => r.unit },
    {
      key: "quantity",
      header: "Miqdor",
      align: "right",
      sortKey: "quantity",
      cell: (r) => <span className="font-mono">{r.quantity}</span>,
    },
    {
      key: "unitPrice",
      header: "Birlik narxi",
      align: "right",
      sortKey: "unitPrice",
      cell: (r) => <MoneyDisplay value={r.unitPrice} />,
    },
    {
      key: "totalAmount",
      header: "Jami",
      align: "right",
      sortKey: "totalAmount",
      cell: (r) => <MoneyDisplay value={r.totalAmount} />,
    },
    {
      key: "supplier",
      header: "Yetkazib beruvchi",
      cell: (r) => r.supplier ?? <span className="text-text-tertiary">—</span>,
    },
    {
      key: "expenseType",
      header: "Turi",
      align: "center",
      cell: (r) => <ExpenseTypeBadge type={r.expenseType} />,
    },
    {
      key: "actions",
      header: "Amallar",
      align: "right",
      cell: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/app/expenses/${r.id}`)}>
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/app/expenses/${r.id}/edit`)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setToDelete(r)}>
            <Trash2 className="w-4 h-4 text-danger-600" />
          </Button>
        </div>
      ),
    },
  ];

  const handleDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("Yozuv o'chirildi");
        setToDelete(null);
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "O'chirib bo'lmadi"),
    });
  };

  const handleTypeChange = (value: string) => {
    setFilters({ expenseType: value === "ALL" ? undefined : (value as ExpenseType) });
  };

  return (
    <div className="p-8 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
            Xarajatlar
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            Kirim va chiqimlarni boshqaring
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/app/expenses/report")}>
            <BarChart3 className="w-4 h-4" /> Hisobot
          </Button>
          <Button variant="ghost" onClick={() => navigate("/app/expenses/import")}>
            <Upload className="w-4 h-4" /> Excel yuklash
          </Button>
          <Button onClick={() => navigate("/app/expenses/new")}>
            <Plus className="w-4 h-4" /> Yangi xarajat
          </Button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard
          label="Jami KIRIM"
          value={summaryQuery.data?.totalIncome}
          loading={summaryQuery.isLoading}
          tone="positive"
        />
        <SummaryCard
          label="Jami CHIQIM"
          value={summaryQuery.data?.totalExpense}
          loading={summaryQuery.isLoading}
          tone="negative"
        />
        <SummaryCard
          label="Balans"
          value={summaryQuery.data ? balance : undefined}
          loading={summaryQuery.isLoading}
          tone="auto"
        />
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <DateRangePicker
            from={filters.from}
            to={filters.to}
            onChange={(r) => setFilters({ from: r.from, to: r.to })}
          />
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Turi
            </label>
            <Select
              value={filters.expenseType ?? "ALL"}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Hammasi</SelectItem>
                <SelectItem value="KIRIM">KIRIM</SelectItem>
                <SelectItem value="CHIQIM">CHIQIM</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Tovar
            </label>
            <Input
              placeholder="Qidiruv…"
              value={productInput}
              onChange={(e) => setProductInput(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Kategoriya
            </label>
            <Input
              placeholder="Qidiruv…"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
            />
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setProductInput("");
              setCategoryInput("");
              resetFilters();
            }}
          >
            <RotateCcw className="w-4 h-4" /> Filtrlarni tozalash
          </Button>
        </div>
      </Card>

      <DataTable<ExpenseRecord>
        columns={columns}
        data={expensesQuery.data?.content}
        rowKey={(r) => r.id}
        isLoading={expensesQuery.isLoading || expensesQuery.isFetching}
        isError={expensesQuery.isError}
        errorMessage={(expensesQuery.error as Error)?.message}
        onRetry={() => void expensesQuery.refetch()}
        sort={filters.sort}
        onSortChange={(s) => setFilters({ sort: s })}
        emptyState={
          <EmptyState
            title="Hozircha yozuvlar yo'q"
            message="Yangi xarajat yarating yoki Excel'dan yuklang."
            action={
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => navigate("/app/expenses/import")}>
                  <Upload className="w-4 h-4" /> Excel yuklash
                </Button>
                <Button onClick={() => navigate("/app/expenses/new")}>
                  <Plus className="w-4 h-4" /> Yangi xarajat
                </Button>
              </div>
            }
          />
        }
        pagination={
          expensesQuery.data
            ? {
                page: expensesQuery.data.number,
                size: expensesQuery.data.size,
                totalPages: expensesQuery.data.totalPages,
                totalElements: expensesQuery.data.totalElements,
                onPageChange: (p) => setFilters({ page: p }),
                onSizeChange: (s) => setFilters({ size: s }),
              }
            : undefined
        }
        onRowClick={(r) => navigate(`/app/expenses/${r.id}`)}
      />

      <ConfirmDialog
        open={toDelete != null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Yozuvni o'chirish"
        description={
          toDelete && (
            <span>
              <strong>{toDelete.productName}</strong> yozuvini o'chirmoqchimisiz?
              Bu amalni bekor qilib bo'lmaydi.
            </span>
          )
        }
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  loading,
  tone,
}: {
  label: string;
  value: number | undefined;
  loading: boolean;
  tone: "positive" | "negative" | "auto";
}) {
  return (
    <Card>
      <div className="text-xs uppercase tracking-wide text-text-tertiary">
        {label}
      </div>
      <div className="mt-1 text-2xl font-bold">
        {loading ? (
          <div className="h-7 w-32 bg-cream-100 rounded animate-pulse" />
        ) : (
          <MoneyDisplay value={value ?? 0} tone={tone} />
        )}
      </div>
    </Card>
  );
}
