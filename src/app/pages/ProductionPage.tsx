import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, RefreshCcw, Calendar, Package2 } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/data-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useFactory } from "../context/FactoryContext";
import { useAuth } from "../context/AuthContext";
import {
  ApiError,
  useCreateWorkOrderMutation,
  useSetWorkOrderStatusMutation,
  useUpdateWorkOrderMutation,
  useWorkOrdersByFactoryQuery,
  type Role,
  type WorkOrderDTO,
  type WorkOrderStatus,
  type WorkOrderUpsertRequest,
} from "../../api";
import { formatDate, formatNumber } from "../../lib/format";

const STATUS_FLOW: WorkOrderStatus[] = [
  "PENDING",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];

const STATUS_LABEL: Record<WorkOrderStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In progress",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const STATUS_VARIANT: Record<WorkOrderStatus, "default" | "info" | "warning" | "success" | "danger"> = {
  PENDING: "default",
  IN_PROGRESS: "info",
  ON_HOLD: "warning",
  COMPLETED: "success",
  CANCELLED: "danger",
};

const CAN_EDIT: Role[] = ["ROLE_FLOOR_MANAGER", "ROLE_DIRECTOR", "ROLE_SUPER_ADMIN"];

export function ProductionPage() {
  const { factoryId } = useFactory();
  const { hasRole } = useAuth();
  const canEdit = hasRole(...CAN_EDIT);

  const ordersQuery = useWorkOrdersByFactoryQuery(factoryId);

  const [createOpen, setCreateOpen] = useState(false);
  const [active, setActive] = useState<WorkOrderDTO | null>(null);

  if (factoryId == null) {
    return (
      <div className="p-8">
        <Card className="text-center text-text-secondary">
          No factory selected. Pick one in the sidebar to manage work orders.
        </Card>
      </div>
    );
  }

  const grouped: Record<WorkOrderStatus, WorkOrderDTO[]> = {
    PENDING: [],
    IN_PROGRESS: [],
    ON_HOLD: [],
    COMPLETED: [],
    CANCELLED: [],
  };
  for (const wo of ordersQuery.data ?? []) {
    grouped[wo.status]?.push(wo);
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
            Ishlab chiqarish
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            {(ordersQuery.data ?? []).length} work orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => void ordersQuery.refetch()}>
            <RefreshCcw className="w-4 h-4" /> Refresh
          </Button>
          {canEdit && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> New work order
            </Button>
          )}
        </div>
      </div>

      {ordersQuery.isError ? (
        <ErrorState
          title="Failed to load work orders"
          message={(ordersQuery.error as Error)?.message}
          onRetry={() => void ordersQuery.refetch()}
        />
      ) : ordersQuery.isLoading ? (
        <LoadingState />
      ) : (ordersQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No work orders yet"
          message="Create your first work order to start tracking production."
          action={
            canEdit ? (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" /> New work order
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {STATUS_FLOW.map((status) => (
            <div key={status} className="flex flex-col gap-3 min-h-[200px]">
              <div className="flex items-center justify-between px-1">
                <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
                <span className="text-xs text-text-tertiary">{grouped[status].length}</span>
              </div>
              <div className="space-y-3">
                {grouped[status].length === 0 && (
                  <div className="text-xs text-text-tertiary text-center py-4 border border-dashed border-border-default rounded-[10px]">
                    Empty
                  </div>
                )}
                {grouped[status].map((wo) => (
                  <WorkOrderCard
                    key={wo.id}
                    wo={wo}
                    onClick={() => setActive(wo)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <NewWorkOrderDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        factoryId={factoryId}
      />

      <WorkOrderDetailDialog
        wo={active}
        onClose={() => setActive(null)}
        canEdit={canEdit}
      />
    </div>
  );
}

function WorkOrderCard({ wo, onClick }: { wo: WorkOrderDTO; onClick: () => void }) {
  const pct = Math.min(100, Math.max(0, wo.completionPercentage ?? 0));
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-card border border-border-default rounded-[10px] p-3 hover:shadow-[0_4px_6px_-1px_rgba(11,31,58,0.08)] transition-shadow"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="text-sm font-semibold text-navy-900 truncate">{wo.workOrderNumber}</div>
        {wo.defectRate > 0 && (
          <Badge variant="warning" className="text-[10px] px-1.5 py-0.5">
            {wo.defectRate.toFixed(1)}%
          </Badge>
        )}
      </div>
      <div className="text-xs text-text-secondary mb-2 truncate">
        {wo.styleName || `Style #${wo.styleId}`}
      </div>
      <div className="flex items-center gap-2 text-xs text-text-tertiary mb-2">
        <Package2 className="w-3 h-3" />
        <span className="font-mono">
          {formatNumber(wo.completedQuantity)} / {formatNumber(wo.plannedQuantity)}
        </span>
      </div>
      <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      {wo.plannedEndDate && (
        <div className="flex items-center gap-1 text-xs text-text-tertiary mt-2">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(wo.plannedEndDate)}</span>
        </div>
      )}
    </button>
  );
}

interface NewWorkOrderDialogProps {
  open: boolean;
  onClose: () => void;
  factoryId: number;
}

function NewWorkOrderDialog({ open, onClose, factoryId }: NewWorkOrderDialogProps) {
  const create = useCreateWorkOrderMutation();
  const [form, setForm] = useState({
    workOrderNumber: "",
    styleId: "",
    plannedQuantity: "",
    plannedStartDate: "",
    plannedEndDate: "",
    notes: "",
  });

  useEffect(() => {
    if (!open) {
      setForm({
        workOrderNumber: "",
        styleId: "",
        plannedQuantity: "",
        plannedStartDate: "",
        plannedEndDate: "",
        notes: "",
      });
    }
  }, [open]);

  const handleSubmit = () => {
    if (!form.workOrderNumber.trim() || !form.styleId || !form.plannedQuantity) {
      toast.error("Fill in number, style ID, and planned quantity");
      return;
    }
    const payload: WorkOrderUpsertRequest = {
      workOrderNumber: form.workOrderNumber.trim(),
      styleId: Number(form.styleId),
      factoryId,
      plannedQuantity: Number(form.plannedQuantity),
      plannedStartDate: form.plannedStartDate ? `${form.plannedStartDate}:00` : undefined,
      plannedEndDate: form.plannedEndDate ? `${form.plannedEndDate}:00` : undefined,
      notes: form.notes || undefined,
    };
    create.mutate(payload, {
      onSuccess: () => {
        toast.success("Work order created");
        onClose();
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "Create failed"),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle>New work order</DialogTitle>
          <DialogDescription>Create a production work order for this factory.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Work order number</label>
            <Input
              value={form.workOrderNumber}
              onChange={(e) => setForm({ ...form, workOrderNumber: e.target.value })}
              placeholder="WO-2026-001"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Style ID</label>
              <Input
                type="number"
                value={form.styleId}
                onChange={(e) => setForm({ ...form, styleId: e.target.value })}
                placeholder="3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Planned quantity</label>
              <Input
                type="number"
                value={form.plannedQuantity}
                onChange={(e) => setForm({ ...form, plannedQuantity: e.target.value })}
                placeholder="1000"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Planned start</label>
              <Input
                type="datetime-local"
                value={form.plannedStartDate}
                onChange={(e) => setForm({ ...form, plannedStartDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Planned end</label>
              <Input
                type="datetime-local"
                value={form.plannedEndDate}
                onChange={(e) => setForm({ ...form, plannedEndDate: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Notes</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={create.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={create.isPending}>
            {create.isPending ? "Creating…" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DetailProps {
  wo: WorkOrderDTO | null;
  onClose: () => void;
  canEdit: boolean;
}

function WorkOrderDetailDialog({ wo, onClose, canEdit }: DetailProps) {
  const updateMutation = useUpdateWorkOrderMutation();
  const statusMutation = useSetWorkOrderStatusMutation();
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState({
    plannedQuantity: "",
    completedQuantity: "",
    defectiveQuantity: "",
    notes: "",
  });

  useEffect(() => {
    if (wo) {
      setEdit({
        plannedQuantity: String(wo.plannedQuantity),
        completedQuantity: String(wo.completedQuantity),
        defectiveQuantity: String(wo.defectiveQuantity),
        notes: wo.notes ?? "",
      });
      setEditing(false);
    }
  }, [wo]);

  const open = wo != null;

  const handleStatus = (status: WorkOrderStatus) => {
    if (!wo) return;
    statusMutation.mutate(
      { id: wo.id, status },
      {
        onSuccess: () => toast.success(`Status → ${STATUS_LABEL[status]}`),
        onError: (e) =>
          toast.error(e instanceof ApiError ? e.message : "Status update failed"),
      },
    );
  };

  const saveEdit = () => {
    if (!wo) return;
    updateMutation.mutate(
      {
        id: wo.id,
        payload: {
          workOrderNumber: wo.workOrderNumber,
          styleId: wo.styleId,
          factoryId: wo.factoryId,
          plannedQuantity: Number(edit.plannedQuantity),
          completedQuantity: Number(edit.completedQuantity),
          defectiveQuantity: Number(edit.defectiveQuantity),
          notes: edit.notes,
        },
      },
      {
        onSuccess: () => {
          toast.success("Work order updated");
          setEditing(false);
        },
        onError: (e) =>
          toast.error(e instanceof ApiError ? e.message : "Update failed"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card">
        {wo && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {wo.workOrderNumber}
                <Badge variant={STATUS_VARIANT[wo.status]}>{STATUS_LABEL[wo.status]}</Badge>
              </DialogTitle>
              <DialogDescription>
                {wo.styleName || `Style #${wo.styleId}`}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <Stat label="Planned" value={formatNumber(wo.plannedQuantity)} />
              <Stat label="Completed" value={formatNumber(wo.completedQuantity)} />
              <Stat label="Defective" value={formatNumber(wo.defectiveQuantity)} />
              <Stat label="Completion" value={`${wo.completionPercentage.toFixed(1)}%`} />
              <Stat label="Defect rate" value={`${wo.defectRate.toFixed(2)}%`} />
              <Stat label="Planned start" value={formatDate(wo.plannedStartDate)} />
              <Stat label="Planned end" value={formatDate(wo.plannedEndDate)} />
              <Stat label="Actual start" value={formatDate(wo.actualStartDate)} />
              <Stat label="Actual end" value={formatDate(wo.actualEndDate)} />
            </div>

            {editing ? (
              <div className="space-y-3 border-t border-border-default pt-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-navy-900 mb-1">Planned</label>
                    <Input
                      type="number"
                      min={0}
                      value={edit.plannedQuantity}
                      onChange={(e) => setEdit({ ...edit, plannedQuantity: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy-900 mb-1">Completed</label>
                    <Input
                      type="number"
                      min={0}
                      value={edit.completedQuantity}
                      onChange={(e) => setEdit({ ...edit, completedQuantity: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy-900 mb-1">Defective</label>
                    <Input
                      type="number"
                      min={0}
                      value={edit.defectiveQuantity}
                      onChange={(e) => setEdit({ ...edit, defectiveQuantity: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-900 mb-1">Notes</label>
                  <textarea
                    className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
                    value={edit.notes}
                    onChange={(e) => setEdit({ ...edit, notes: e.target.value })}
                  />
                </div>
              </div>
            ) : wo.notes ? (
              <div className="text-sm text-text-secondary bg-cream-50 p-3 rounded-[10px]">{wo.notes}</div>
            ) : null}

            <DialogFooter className="flex-col sm:flex-row gap-2">
              {canEdit && (
                <div className="flex-1 flex items-center gap-2">
                  <Select
                    value={wo.status}
                    onValueChange={(v) => handleStatus(v as WorkOrderStatus)}
                    disabled={statusMutation.isPending}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_FLOW.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {editing ? (
                    <>
                      <Button variant="ghost" onClick={() => setEditing(false)} disabled={updateMutation.isPending}>
                        Cancel edit
                      </Button>
                      <Button onClick={saveEdit} disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" onClick={() => setEditing(true)}>Edit</Button>
                  )}
                </div>
              )}
              <Button variant="ghost" onClick={onClose}>Close</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-cream-50 rounded-[10px] p-3">
      <div className="text-xs text-text-tertiary">{label}</div>
      <div className="font-mono text-sm font-semibold text-navy-900">{value}</div>
    </div>
  );
}
