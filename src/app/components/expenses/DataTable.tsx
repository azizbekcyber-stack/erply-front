import { ReactNode } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Button } from "../ui/Button";
import { ErrorState, EmptyState } from "../ui/data-state";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Property name to send in the `sort` query (e.g. "documentDate"). Omit to disable sorting on this column. */
  sortKey?: string;
  align?: "left" | "right" | "center";
  width?: string;
}

interface PaginationState {
  page: number; // 0-based
  size: number;
  totalPages: number;
  totalElements: number;
  pageSizes?: number[];
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[] | undefined;
  rowKey: (row: T) => string | number;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyState?: ReactNode;
  /** Current sort string in the form "field,direction" (e.g. "documentDate,desc"). */
  sort?: string;
  onSortChange?: (sort: string) => void;
  pagination?: PaginationState;
  onRowClick?: (row: T) => void;
}

/** Internal: parse "field,dir" sort token. */
function parseSort(sort: string | undefined): { field: string; dir: "asc" | "desc" } | null {
  if (!sort) return null;
  const [field, dir] = sort.split(",");
  if (!field) return null;
  return { field, dir: dir === "asc" ? "asc" : "desc" };
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  emptyState,
  sort,
  onSortChange,
  pagination,
  onRowClick,
}: DataTableProps<T>) {
  const parsed = parseSort(sort);

  const handleHeaderClick = (col: DataTableColumn<T>) => {
    if (!col.sortKey || !onSortChange) return;
    if (parsed?.field === col.sortKey) {
      onSortChange(`${col.sortKey},${parsed.dir === "asc" ? "desc" : "asc"}`);
    } else {
      onSortChange(`${col.sortKey},asc`);
    }
  };

  if (isError) {
    return (
      <ErrorState
        title="Yuklab bo'lmadi"
        message={errorMessage}
        onRetry={onRetry}
        retryLabel="Qayta urinish"
      />
    );
  }

  return (
    <div className="bg-card border border-border-default rounded-[14px] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-cream-50 border-b border-border-default">
              {columns.map((col) => {
                const isActive = parsed?.field === col.sortKey;
                const SortIcon = !col.sortKey
                  ? null
                  : isActive && parsed?.dir === "asc"
                    ? ArrowUp
                    : isActive && parsed?.dir === "desc"
                      ? ArrowDown
                      : ArrowUpDown;
                return (
                  <th
                    key={col.key}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      "px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wide whitespace-nowrap",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                      col.align !== "right" && col.align !== "center" && "text-left",
                      col.sortKey && onSortChange && "cursor-pointer select-none hover:text-navy-900",
                    )}
                    onClick={() => handleHeaderClick(col)}
                  >
                    <span
                      className={cn(
                        "inline-flex items-center gap-1",
                        col.align === "right" && "justify-end",
                        col.align === "center" && "justify-center",
                      )}
                    >
                      {col.header}
                      {SortIcon && <SortIcon className={cn("w-3 h-3", isActive && "text-blue-600")} />}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {isLoading && !data ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="border-b border-border-default last:border-b-0">
                  {columns.map((col, j) => (
                    <td key={`s-${i}-${j}`} className="px-4 py-3">
                      <div className="h-4 bg-cream-100 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : !data || data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  {emptyState ?? (
                    <EmptyState title="Hozircha yozuvlar yo'q" />
                  )}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={cn(
                    "border-b border-border-default last:border-b-0",
                    onRowClick && "cursor-pointer hover:bg-cream-50",
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "px-4 py-3 text-navy-900",
                        col.align === "right" && "text-right",
                        col.align === "center" && "text-center",
                      )}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <Pagination
          page={pagination.page}
          size={pagination.size}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          pageSizes={pagination.pageSizes ?? [10, 25, 50, 100]}
          onPageChange={pagination.onPageChange}
          onSizeChange={pagination.onSizeChange}
        />
      )}
    </div>
  );
}

interface PaginationProps {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  pageSizes: number[];
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

function Pagination({
  page,
  size,
  totalPages,
  totalElements,
  pageSizes,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  const start = totalElements === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border-default bg-cream-50/40 text-sm">
      <div className="flex items-center gap-3 text-text-secondary">
        <span>
          {start}–{end} / {totalElements}
        </span>
        <select
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="text-sm border border-border-default rounded-[8px] px-2 py-1 bg-card outline-none focus:border-blue-600"
        >
          {pageSizes.map((s) => (
            <option key={s} value={s}>
              {s} / sahifa
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          aria-label="Oldingi sahifa"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="px-2 text-text-secondary">
          {page + 1} / {Math.max(totalPages, 1)}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Keyingi sahifa"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
