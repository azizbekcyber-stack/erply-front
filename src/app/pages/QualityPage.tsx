import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, RefreshCcw, Pencil, Camera, AlertTriangle } from "lucide-react";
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
  useCreateDefectMutation,
  useDefectsByFactoryQuery,
  useUpdateDefectMutation,
  useUploadDefectPhotoMutation,
  useWorkOrdersByFactoryQuery,
  type DefectCreateRequest,
  type DefectDTO,
  type DefectSeverity,
  type Role,
  type WorkOrderDTO,
} from "../../api";
import { formatDateTime } from "../../lib/format";

const CAN_CREATE: Role[] = ["ROLE_FLOOR_MANAGER", "ROLE_OPERATOR", "ROLE_SUPER_ADMIN"];
const CAN_EDIT: Role[] = ["ROLE_FLOOR_MANAGER", "ROLE_SUPER_ADMIN"];

const SEVERITY_VARIANT: Record<DefectSeverity, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "warning",
  HIGH: "danger",
};

export function QualityPage() {
  const { factoryId } = useFactory();
  const { hasRole } = useAuth();
  const canCreate = hasRole(...CAN_CREATE);
  const canEdit = hasRole(...CAN_EDIT);

  const defectsQuery = useDefectsByFactoryQuery(factoryId);
  const workOrdersQuery = useWorkOrdersByFactoryQuery(factoryId);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<DefectDTO | null>(null);
  const [severityFilter, setSeverityFilter] = useState<DefectSeverity | "ALL">("ALL");

  const filtered = useMemo(() => {
    const list = defectsQuery.data ?? [];
    return severityFilter === "ALL"
      ? list
      : list.filter((d) => d.severity === severityFilter);
  }, [defectsQuery.data, severityFilter]);

  if (factoryId == null) {
    return (
      <div className="p-8">
        <Card className="text-center text-text-secondary">No factory selected.</Card>
      </div>
    );
  }

  const counts = (defectsQuery.data ?? []).reduce(
    (acc, d) => {
      acc[d.severity]++;
      acc.total++;
      return acc;
    },
    { LOW: 0, MEDIUM: 0, HIGH: 0, total: 0 },
  );

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: 'Manrope' }}>
            Sifat
          </h1>
          <p className="text-sm text-text-tertiary mt-1">{counts.total} defects recorded</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => void defectsQuery.refetch()}>
            <RefreshCcw className="w-4 h-4" /> Refresh
          </Button>
          {canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> Report defect
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <SeverityCard label="High" count={counts.HIGH} variant="danger" />
        <SeverityCard label="Medium" count={counts.MEDIUM} variant="warning" />
        <SeverityCard label="Low" count={counts.LOW} variant="default" />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-text-secondary">Filter:</span>
        {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSeverityFilter(s)}
            className={`px-3 py-1 rounded-[6px] text-xs font-semibold transition-all ${
              severityFilter === s
                ? "bg-blue-600 text-white"
                : "bg-cream-50 text-text-secondary hover:bg-cream-100"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {defectsQuery.isError ? (
        <ErrorState
          title="Failed to load defects"
          message={(defectsQuery.error as Error)?.message}
          onRetry={() => void defectsQuery.refetch()}
        />
      ) : defectsQuery.isLoading ? (
        <LoadingState />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={(defectsQuery.data ?? []).length === 0
            ? "No defects recorded"
            : "No defects match this filter"}
          message={(defectsQuery.data ?? []).length === 0
            ? "When the floor or AI inspector reports an issue, it will show up here."
            : undefined}
          action={
            canCreate && (defectsQuery.data ?? []).length === 0 ? (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" /> Report defect
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <Card key={d.id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy-900 truncate">{d.defectType}</div>
                  <div className="text-xs text-text-tertiary truncate">
                    {d.workOrderNumber || `WO #${d.workOrderId}`}
                  </div>
                </div>
                <Badge variant={SEVERITY_VARIANT[d.severity]}>{d.severity}</Badge>
              </div>

              {d.photoUrl && (
                <div className="rounded-[10px] overflow-hidden bg-cream-50 border border-border-default">
                  <img
                    src={d.photoUrl}
                    alt={d.defectType}
                    className="w-full h-32 object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}

              {d.defectDescription && (
                <p className="text-sm text-text-secondary">{d.defectDescription}</p>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs text-text-tertiary">
                <div>Qty: <span className="font-mono text-navy-900">{d.quantity}</span></div>
                <div>{formatDateTime(d.detectionDate)}</div>
                {d.detectedBy && <div>By: {d.detectedBy}</div>}
                {d.yoloConfidence != null && (
                  <div className="flex items-center gap-1">
                    <Camera className="w-3 h-3" /> {(d.yoloConfidence * 100).toFixed(0)}%
                  </div>
                )}
              </div>

              {canEdit && (
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" onClick={() => setEditTarget(d)}>
                    <Pencil className="w-4 h-4" /> Edit
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <CreateDefectDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        factoryId={factoryId}
        workOrders={workOrdersQuery.data ?? []}
      />

      <EditDefectDialog
        defect={editTarget}
        onClose={() => setEditTarget(null)}
      />
    </div>
  );
}

function SeverityCard({
  label,
  count,
  variant,
}: {
  label: string;
  count: number;
  variant: "danger" | "warning" | "default";
}) {
  const colors: Record<string, string> = {
    danger: "bg-danger-100/40 text-danger-600 border-danger-100",
    warning: "bg-warning-100/40 text-warning-600 border-warning-100",
    default: "bg-cream-50 text-navy-900 border-border-default",
  };
  return (
    <div className={`rounded-[14px] border p-4 ${colors[variant]}`}>
      <div className="text-sm font-semibold flex items-center gap-2">
        <AlertTriangle className="w-4 h-4" /> {label}
      </div>
      <div className="font-mono text-3xl font-bold text-navy-900 mt-1">{count}</div>
    </div>
  );
}

interface CreateProps {
  open: boolean;
  onClose: () => void;
  factoryId: number;
  workOrders: WorkOrderDTO[];
}

function CreateDefectDialog({ open, onClose, factoryId, workOrders }: CreateProps) {
  const create = useCreateDefectMutation();
  const upload = useUploadDefectPhotoMutation();
  const [form, setForm] = useState({
    workOrderId: "",
    defectType: "",
    severity: "MEDIUM" as DefectSeverity,
    defectDescription: "",
    quantity: "1",
    photoUrl: "",
    notes: "",
  });

  useEffect(() => {
    if (!open) {
      setForm({
        workOrderId: "",
        defectType: "",
        severity: "MEDIUM",
        defectDescription: "",
        quantity: "1",
        photoUrl: "",
        notes: "",
      });
    }
  }, [open]);

  const handleFile = (file: File) => {
    upload.mutate(file, {
      onSuccess: (res) => {
        setForm((f) => ({ ...f, photoUrl: res.photoUrl }));
        toast.success("Photo uploaded");
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "Upload failed"),
    });
  };

  const handleSubmit = () => {
    if (!form.workOrderId || !form.defectType.trim()) {
      toast.error("Pick a work order and defect type");
      return;
    }
    const payload: DefectCreateRequest = {
      workOrderId: Number(form.workOrderId),
      factoryId,
      defectType: form.defectType.trim(),
      severity: form.severity,
      defectDescription: form.defectDescription || undefined,
      quantity: form.quantity ? Number(form.quantity) : undefined,
      photoUrl: form.photoUrl || undefined,
      notes: form.notes || undefined,
    };
    create.mutate(payload, {
      onSuccess: () => {
        toast.success("Defect recorded");
        onClose();
      },
      onError: (e) => toast.error(e instanceof ApiError ? e.message : "Create failed"),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle>Report defect</DialogTitle>
          <DialogDescription>Attach a defect to an existing work order.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Work order</label>
            <Select
              value={form.workOrderId}
              onValueChange={(v) => setForm({ ...form, workOrderId: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder={workOrders.length ? "Select…" : "No work orders"} />
              </SelectTrigger>
              <SelectContent>
                {workOrders.map((wo) => (
                  <SelectItem key={wo.id} value={String(wo.id)}>
                    {wo.workOrderNumber} — {wo.styleName ?? `Style #${wo.styleId}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Defect type</label>
              <Input
                value={form.defectType}
                onChange={(e) => setForm({ ...form, defectType: e.target.value })}
                placeholder="Stitching"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Severity</label>
              <Select
                value={form.severity}
                onValueChange={(v) => setForm({ ...form, severity: v as DefectSeverity })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Quantity</label>
              <Input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Photo</label>
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] border border-dashed border-border-default text-sm text-text-secondary cursor-pointer hover:bg-cream-50 transition-colors">
                  <Camera className="w-4 h-4" />
                  <span>{upload.isPending ? "Uploading…" : "Upload from device"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={upload.isPending}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFile(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                <Input
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="…or paste a URL"
                />
                {form.photoUrl && (
                  <div className="rounded-[10px] overflow-hidden bg-cream-50 border border-border-default">
                    <img
                      src={form.photoUrl}
                      alt="Defect preview"
                      className="w-full h-32 object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[60px] resize-none"
              value={form.defectDescription}
              onChange={(e) => setForm({ ...form, defectDescription: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Notes</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[60px] resize-none"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={create.isPending || upload.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={create.isPending || upload.isPending}
          >
            {create.isPending ? "Saving…" : upload.isPending ? "Uploading…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditProps {
  defect: DefectDTO | null;
  onClose: () => void;
}

function EditDefectDialog({ defect, onClose }: EditProps) {
  const update = useUpdateDefectMutation();
  const [form, setForm] = useState({
    defectDescription: "",
    severity: "MEDIUM" as DefectSeverity,
    notes: "",
  });

  useEffect(() => {
    if (defect) {
      setForm({
        defectDescription: defect.defectDescription ?? "",
        severity: defect.severity,
        notes: defect.notes ?? "",
      });
    }
  }, [defect]);

  const handleSave = () => {
    if (!defect) return;
    update.mutate(
      {
        id: defect.id,
        payload: {
          defectDescription: form.defectDescription,
          severity: form.severity,
          notes: form.notes,
        },
      },
      {
        onSuccess: () => {
          toast.success("Defect updated");
          onClose();
        },
        onError: (e) =>
          toast.error(e instanceof ApiError ? e.message : "Update failed"),
      },
    );
  };

  return (
    <Dialog open={defect != null} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-md">
        <DialogHeader>
          <DialogTitle>Edit defect</DialogTitle>
          <DialogDescription>
            Only description, severity, and notes can be changed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Severity</label>
            <Select
              value={form.severity}
              onValueChange={(v) => setForm({ ...form, severity: v as DefectSeverity })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Low</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
              value={form.defectDescription}
              onChange={(e) => setForm({ ...form, defectDescription: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Notes</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[60px] resize-none"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={update.isPending}>Cancel</Button>
          <Button onClick={handleSave} disabled={update.isPending}>
            {update.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
