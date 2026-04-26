import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  Hash,
} from "lucide-react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ErrorState } from "../../components/ui/data-state";
import { DateRangePicker } from "../../components/expenses/DateRangePicker";
import {
  DataTable,
  type DataTableColumn,
} from "../../components/expenses/DataTable";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import { useSummaryQuery, type ProductSummary } from "../../../api";

function defaultRange(): { from: string; to: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export function ExpenseReportPage() {
  const navigate = useNavigate();
  const [range, setRange] = useState<{ from?: string; to?: string }>(() =>
    defaultRange(),
  );
  const summaryQuery = useSummaryQuery({ from: range.from, to: range.to });

  const [search, setSearch] = useState("");
  const [productSort, setProductSort] = useState("totalAmount,desc");

  const filteredProducts = useMemo(() => {
    const list = summaryQuery.data?.byProduct ?? [];
    const filtered = search
      ? list.filter((p) =>
          p.productName.toLowerCase().includes(search.toLowerCase()),
        )
      : list;
    const [field, dir] = productSort.split(",");
    const factor = dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = (a as unknown as Record<string, number | string>)[field];
      const bv = (b as unknown as Record<string, number | string>)[field];
      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * factor;
      }
      return String(av).localeCompare(String(bv)) * factor;
    });
  }, [summaryQuery.data, search, productSort]);

  const top10 = useMemo(
    () =>
      [...(summaryQuery.data?.byProduct ?? [])]
        .sort((a, b) => b.totalAmount - a.totalAmount)
        .slice(0, 10),
    [summaryQuery.data],
  );

  const handleExport = () => {
    if (!summaryQuery.data) return;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          totalIncome: summaryQuery.data.totalIncome,
          totalExpense: summaryQuery.data.totalExpense,
          balance:
            summaryQuery.data.totalIncome - summaryQuery.data.totalExpense,
          recordCount: summaryQuery.data.byProduct.reduce(
            (s, p) => s + (p.totalQuantity > 0 ? 1 : 0),
            0,
          ),
        },
      ]),
      "Summary",
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(summaryQuery.data.byCategory),
      "ByCategory",
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(summaryQuery.data.byProduct),
      "ByProduct",
    );
    const stamp = `${range.from ?? ""}_${range.to ?? ""}`;
    XLSX.writeFile(wb, `expense-report-${stamp}.xlsx`);
    toast.success("Excel hisobot yaratildi");
  };

  const balance =
    (summaryQuery.data?.totalIncome ?? 0) - (summaryQuery.data?.totalExpense ?? 0);

  const productColumns: DataTableColumn<ProductSummary>[] = [
    {
      key: "productName",
      header: "Tovar",
      sortKey: "productName",
      cell: (p) => p.productName,
    },
    {
      key: "totalQuantity",
      header: "Miqdor",
      align: "right",
      sortKey: "totalQuantity",
      cell: (p) => <span className="font-mono">{p.totalQuantity}</span>,
    },
    {
      key: "totalAmount",
      header: "Jami summa",
      align: "right",
      sortKey: "totalAmount",
      cell: (p) => <MoneyDisplay value={p.totalAmount} />,
    },
  ];

  return (
    <div className="p-8 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/app/expenses")}>
            <ArrowLeft className="w-4 h-4" /> Ro'yxat
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
              Hisobot
            </h1>
            <p className="text-sm text-text-tertiary mt-1">
              Tanlangan davr bo'yicha umumiy ko'rsatkichlar
            </p>
          </div>
        </div>
        <div className="flex items-end gap-3">
          <DateRangePicker
            from={range.from}
            to={range.to}
            onChange={(r) => setRange(r)}
          />
          <Button
            variant="ghost"
            onClick={handleExport}
            disabled={!summaryQuery.data}
          >
            <Download className="w-4 h-4" /> Excel'ga eksport
          </Button>
        </div>
      </div>

      {summaryQuery.isError && (
        <ErrorState
          title="Hisobotni yuklab bo'lmadi"
          message={(summaryQuery.error as Error)?.message}
          onRetry={() => void summaryQuery.refetch()}
        />
      )}

      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="Jami KIRIM"
          icon={<TrendingUp className="w-4 h-4" />}
          value={summaryQuery.data?.totalIncome}
          loading={summaryQuery.isLoading}
          tone="positive"
        />
        <KpiCard
          label="Jami CHIQIM"
          icon={<TrendingDown className="w-4 h-4" />}
          value={summaryQuery.data?.totalExpense}
          loading={summaryQuery.isLoading}
          tone="negative"
        />
        <KpiCard
          label="Balans"
          icon={<Wallet className="w-4 h-4" />}
          value={summaryQuery.data ? balance : undefined}
          loading={summaryQuery.isLoading}
          tone="auto"
        />
        <CountCard
          label="Yozuvlar"
          icon={<Hash className="w-4 h-4" />}
          value={summaryQuery.data?.byProduct.length ?? 0}
          loading={summaryQuery.isLoading}
        />
      </div>

      <Card>
        <h3 className="text-sm font-semibold text-navy-900 mb-3">
          Kategoriya bo'yicha
        </h3>
        {summaryQuery.isLoading ? (
          <div className="h-64 bg-cream-100 rounded animate-pulse" />
        ) : (summaryQuery.data?.byCategory ?? []).length === 0 ? (
          <div className="text-center text-sm text-text-tertiary py-12">
            Bu davr uchun ma'lumot yo'q
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={summaryQuery.data!.byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(v) =>
                  new Intl.NumberFormat("uz-UZ").format(Number(v))
                }
              />
              <Bar dataKey="totalAmount" fill="#2563EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-navy-900 mb-3">
          Top 10 tovarlar (summa bo'yicha)
        </h3>
        {summaryQuery.isLoading ? (
          <div className="h-64 bg-cream-100 rounded animate-pulse" />
        ) : top10.length === 0 ? (
          <div className="text-center text-sm text-text-tertiary py-12">
            Bu davr uchun ma'lumot yo'q
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(280, top10.length * 32 + 40)}>
            <BarChart layout="vertical" data={top10} margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="productName"
                tick={{ fontSize: 12 }}
                width={120}
              />
              <Tooltip
                formatter={(v) =>
                  new Intl.NumberFormat("uz-UZ").format(Number(v))
                }
              />
              <Bar dataKey="totalAmount" fill="#7C3AED" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-navy-900">
            Tovarlar ro'yxati
          </h3>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tovar nomi bo'yicha qidiruv…"
            className="max-w-xs"
          />
        </div>
        <DataTable<ProductSummary>
          columns={productColumns}
          data={filteredProducts}
          rowKey={(p) => p.productName}
          isLoading={summaryQuery.isLoading}
          sort={productSort}
          onSortChange={setProductSort}
        />
      </Card>
    </div>
  );
}

function KpiCard({
  label,
  icon,
  value,
  loading,
  tone,
}: {
  label: string;
  icon: React.ReactNode;
  value: number | undefined;
  loading: boolean;
  tone: "positive" | "negative" | "auto";
}) {
  return (
    <Card>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-text-tertiary">
        {icon}
        {label}
      </div>
      <div className="mt-2">
        {loading ? (
          <div className="h-7 w-32 bg-cream-100 rounded animate-pulse" />
        ) : (
          <MoneyDisplay
            value={value ?? 0}
            tone={tone}
            className="text-xl font-bold"
          />
        )}
      </div>
    </Card>
  );
}

function CountCard({
  label,
  icon,
  value,
  loading,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  loading: boolean;
}) {
  return (
    <Card>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-text-tertiary">
        {icon}
        {label}
      </div>
      {loading ? (
        <div className="h-7 w-16 bg-cream-100 rounded animate-pulse mt-2" />
      ) : (
        <div className="mt-2 text-xl font-bold font-mono text-navy-900">
          {value}
        </div>
      )}
    </Card>
  );
}
