import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, RefreshCcw, Send, CheckCircle2, Pencil } from "lucide-react";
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
import { useFactory } from "../context/FactoryContext";
import { useAuth } from "../context/AuthContext";
import {
  ApiError,
  useApproveCostEntryMutation,
  useCostEntriesByFactoryQuery,
  useCreateCostEntryMutation,
  useSubmitCostEntryMutation,
  useUpdateCostEntryMutation,
  type CostEntryDTO,
  type CostEntryStatus,
  type CostEntryUpsertRequest,
  type Role,
} from "../../api";
import { formatDateTime, formatNumber } from "../../lib/format";

const CAN_EDIT: Role[] = ["ROLE_ACCOUNTANT", "ROLE_DIRECTOR", "ROLE_SUPER_ADMIN"];
const CAN_APPROVE: Role[] = ["ROLE_DIRECTOR", "ROLE_SUPER_ADMIN"];

const STATUS_VARIANT: Record<CostEntryStatus, "default" | "info" | "success" | "danger"> = {
  DRAFT: "default",
  SUBMITTED: "info",
  APPROVED: "success",
  REJECTED: "danger",
};

interface FormState {
  materialsCost: string;
  laborCost: string;
  electricityCost: string;
  overheadCost: string;
  maintenanceCost: string;
  productionQuantity: string;
  notes: string;
}

const EMPTY_FORM: FormState = {
  materialsCost: "",
  laborCost: "",
  electricityCost: "",
  overheadCost: "",
  maintenanceCost: "",
  productionQuantity: "",
  notes: "",
};

export function CostsPage() {
  const { factoryId } = useFactory();
  const { hasRole } = useAuth();
  const canEdit = hasRole(...CAN_EDIT);
  const canApprove = hasRole(...CAN_APPROVE);

  const entriesQuery = useCostEntriesByFactoryQuery(factoryId);
  const submitMutation = useSubmitCostEntryMutation();
  const approveMutation = useApproveCostEntryMutation();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CostEntryDTO | null>(null);

  const sortedEntries = useMemo(() => {
    const list = entriesQuery.data ?? [];
    return [...list].sort((a, b) => (a.entryDate < b.entryDate ? 1 : -1));
  }, [entriesQuery.data]);

  if (factoryId == null) {
    return (
      <div className="p-8">
        <Card className="text-center text-text-secondary">No factory selected.</Card>
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (e: CostEntryDTO) => {
    setEditing(e);
    setEditorOpen(true);
  };

  const handleSubmit = (id: number) => {
    submitMutation.mutate(id, {
      onSuccess: () => toast.success("Submitted for approval"),
      onError: (e) => toast.error(e instanceof ApiError ? e.message : "Submit failed"),
    });
  };

  const handleApprove = (id: number) => {
    approveMutation.mutate(id, {
      onSuccess: () => toast.success("Approved"),
      onError: (e) => toast.error(e instanceof ApiError ? e.message : "Approve failed"),
    });
  };

  return (
    <div className="p-8 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
            Xarajatlar
          </h1>
          <p className="text-sm text-text-tertiary mt-1">{sortedEntries.length} entries</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => void entriesQuery.refetch()}>
            <RefreshCcw className="w-4 h-4" /> Refresh
          </Button>
          {canEdit && (
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> New entry
            </Button>
          )}
        </div>
      </div>

      {entriesQuery.isError ? (
        <ErrorState
          title="Failed to load cost entries"
          message={(entriesQuery.error as Error)?.message}
          onRetry={() => void entriesQuery.refetch()}
        />
      ) : entriesQuery.isLoading ? (
        <LoadingState />
      ) : sortedEntries.length === 0 ? (
        <EmptyState
          title="No cost entries yet"
          message="Record this week's materials, labor, and overhead to start tracking CPU."
          action={
            canEdit ? (
              <Button onClick={openCreate}>
                <Plus className="w-4 h-4" /> New entry
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sortedEntries.map((entry) => (
            <Card key={entry.id}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-sm text-text-tertiary">Week {entry.entryWeek}</div>
                  <div className="text-xs text-text-tertiary mt-1">
                    {formatDateTime(entry.entryDate)}
                  </div>
                </div>
                <Badge variant={STATUS_VARIANT[entry.status]}>{entry.status}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <Stat label="Materials" value={formatNumber(entry.materialsCost)} />
                <Stat label="Labor" value={formatNumber(entry.laborCost)} />
                <Stat label="Electricity" value={formatNumber(entry.electricityCost)} />
                <Stat label="Overhead" value={formatNumber(entry.overheadCost)} />
                <Stat label="Maintenance" value={formatNumber(entry.maintenanceCost)} />
                <Stat label="Production qty" value={formatNumber(entry.productionQuantity)} />
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-blue-100/40 rounded-[10px] p-3">
                  <div className="text-xs text-text-tertiary">Total</div>
                  <div className="font-mono text-base font-bold text-navy-900">
                    {formatNumber(entry.totalCost)}
                  </div>
                </div>
                <div className="bg-blue-100/40 rounded-[10px] p-3">
                  <div className="text-xs text-text-tertiary">CPU</div>
                  <div className="font-mono text-base font-bold text-navy-900">
                    {formatNumber(entry.costPerUnit)}
                  </div>
                </div>
              </div>

              {entry.notes && (
                <div className="text-sm text-text-secondary bg-cream-50 p-3 rounded-[10px] mb-3">
                  {entry.notes}
                </div>
              )}

              <div className="flex flex-wrap gap-2 justify-end">
                {canEdit && entry.status === "DRAFT" && (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(entry)}>
                      <Pencil className="w-4 h-4" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleSubmit(entry.id)}
                      disabled={submitMutation.isPending && submitMutation.variables === entry.id}
                    >
                      <Send className="w-4 h-4" /> Submit
                    </Button>
                  </>
                )}
                {canApprove && entry.status === "SUBMITTED" && (
                  <Button
                    size="sm"
                    onClick={() => handleApprove(entry.id)}
                    disabled={approveMutation.isPending && approveMutation.variables === entry.id}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <CostEntryDialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        factoryId={factoryId}
        entry={editing}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-cream-50 rounded-[10px] p-2">
      <div className="text-[11px] text-text-tertiary">{label}</div>
      <div className="font-mono text-sm font-semibold text-navy-900">{value}</div>
    </div>
  );
}

interface CostEntryDialogProps {
  open: boolean;
  onClose: () => void;
  factoryId: number;
  entry: CostEntryDTO | null;
}

function CostEntryDialog({ open, onClose, factoryId, entry }: CostEntryDialogProps) {
  const createMutation = useCreateCostEntryMutation();
  const updateMutation = useUpdateCostEntryMutation();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (entry) {
      setForm({
        materialsCost: String(entry.materialsCost),
        laborCost: String(entry.laborCost),
        electricityCost: String(entry.electricityCost),
        overheadCost: String(entry.overheadCost),
        maintenanceCost: String(entry.maintenanceCost),
        productionQuantity: String(entry.productionQuantity),
        notes: entry.notes ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, entry]);

  const total =
    Number(form.materialsCost || 0) +
    Number(form.laborCost || 0) +
    Number(form.electricityCost || 0) +
    Number(form.overheadCost || 0) +
    Number(form.maintenanceCost || 0);

  const cpu =
    Number(form.productionQuantity) > 0
      ? total / Number(form.productionQuantity)
      : 0;

  const submitting = createMutation.isPending || updateMutation.isPending;

  const handleSave = () => {
    const payload: CostEntryUpsertRequest = {
      factoryId,
      materialsCost: Number(form.materialsCost),
      laborCost: Number(form.laborCost),
      electricityCost: Number(form.electricityCost),
      overheadCost: Number(form.overheadCost),
      maintenanceCost: Number(form.maintenanceCost),
      productionQuantity: Number(form.productionQuantity),
      notes: form.notes || undefined,
    };
    if (
      payload.materialsCost <= 0 ||
      payload.laborCost <= 0 ||
      payload.electricityCost <= 0 ||
      payload.overheadCost <= 0 ||
      payload.maintenanceCost <= 0 ||
      payload.productionQuantity < 1
    ) {
      toast.error("All cost fields must be > 0 and quantity ≥ 1");
      return;
    }

    const opts = {
      onSuccess: () => {
        toast.success(entry ? "Entry updated" : "Entry created");
        onClose();
      },
      onError: (e: Error) =>
        toast.error(e instanceof ApiError ? e.message : "Save failed"),
    };

    if (entry) {
      updateMutation.mutate({ id: entry.id, payload }, opts);
    } else {
      createMutation.mutate(payload, opts);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle>{entry ? "Edit cost entry" : "New cost entry"}</DialogTitle>
          <DialogDescription>
            All amounts in factory currency. Total and CPU are calculated server-side.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <NumField label="Materials cost" value={form.materialsCost}
            onChange={(v) => setForm({ ...form, materialsCost: v })} />
          <NumField label="Labor cost" value={form.laborCost}
            onChange={(v) => setForm({ ...form, laborCost: v })} />
          <NumField label="Electricity cost" value={form.electricityCost}
            onChange={(v) => setForm({ ...form, electricityCost: v })} />
          <NumField label="Overhead cost" value={form.overheadCost}
            onChange={(v) => setForm({ ...form, overheadCost: v })} />
          <NumField label="Maintenance cost" value={form.maintenanceCost}
            onChange={(v) => setForm({ ...form, maintenanceCost: v })} />
          <NumField label="Production quantity" value={form.productionQuantity}
            onChange={(v) => setForm({ ...form, productionQuantity: v })} />
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Notes</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Stat label="Total (preview)" value={formatNumber(total)} />
            <Stat label="CPU (preview)" value={formatNumber(cpu, 2)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} disabled={submitting}>
            {submitting ? "Saving…" : entry ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy-900 mb-1">{label}</label>
      <Input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-mono"
      />
    </div>
  );
}
