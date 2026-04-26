import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, RefreshCcw, Pencil, Building2, MapPin, Users } from "lucide-react";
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
import { useAuth } from "../context/AuthContext";
import { useFactory } from "../context/FactoryContext";
import {
  ApiError,
  useCreateFactoryMutation,
  useFactoriesByOwnerQuery,
  useUpdateFactoryMutation,
  type FactoryDTO,
  type FactoryUpsertRequest,
  type Role,
} from "../../api";
import { formatDate, formatNumber } from "../../lib/format";

const CAN_CREATE: Role[] = ["ROLE_FACTORY_OWNER", "ROLE_SUPER_ADMIN"];
const CAN_EDIT: Role[] = [
  "ROLE_FACTORY_OWNER",
  "ROLE_DIRECTOR",
  "ROLE_SUPER_ADMIN",
];

export function FactoriesPage() {
  const { user, hasRole } = useAuth();
  const { setFactoryId, factoryId } = useFactory();
  const canCreate = hasRole(...CAN_CREATE);
  const canEdit = hasRole(...CAN_EDIT);

  const factoriesQuery = useFactoriesByOwnerQuery(user?.id ?? null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<FactoryDTO | null>(null);

  if (!user?.id) {
    return (
      <div className="p-8">
        <Card className="text-center text-text-secondary">
          User not loaded yet.
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
            Fabrikalar
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            {(factoriesQuery.data ?? []).length} factories
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => void factoriesQuery.refetch()}>
            <RefreshCcw className="w-4 h-4" /> Refresh
          </Button>
          {canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> New factory
            </Button>
          )}
        </div>
      </div>

      {factoriesQuery.isError ? (
        <ErrorState
          title="Failed to load factories"
          message={(factoriesQuery.error as Error)?.message}
          onRetry={() => void factoriesQuery.refetch()}
        />
      ) : factoriesQuery.isLoading ? (
        <LoadingState />
      ) : (factoriesQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No factories yet"
          message="Create your first factory to start tracking production."
          action={
            canCreate ? (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" /> New factory
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {factoriesQuery.data!.map((f) => (
            <Card key={f.id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-base font-semibold text-navy-900 truncate flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    {f.name}
                  </div>
                  <div className="text-xs text-text-tertiary mt-1 truncate">
                    {f.productionType}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {factoryId === f.id ? (
                    <Badge variant="info">Active</Badge>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFactoryId(f.id);
                        toast.success(`Switched to ${f.name}`);
                      }}
                    >
                      Switch
                    </Button>
                  )}
                  {!f.isActive && <Badge variant="default">Inactive</Badge>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs text-text-tertiary">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span className="text-navy-900 font-medium">{f.region}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span className="text-navy-900 font-medium">{formatNumber(f.employeeCount)}</span>
                </div>
                <div className="font-mono text-navy-900 font-medium">{f.currency}</div>
              </div>

              {f.description && (
                <p className="text-sm text-text-secondary bg-cream-50 p-3 rounded-[10px]">
                  {f.description}
                </p>
              )}

              <div className="flex items-center justify-between text-xs text-text-tertiary">
                <span>Owner: {f.ownerName}</span>
                <span>Created {formatDate(f.createdAt)}</span>
              </div>

              {canEdit && (
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(f)}>
                    <Pencil className="w-4 h-4" /> Edit
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <FactoryDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        ownerId={user.id}
        factory={null}
      />

      <FactoryDialog
        open={editing != null}
        onClose={() => setEditing(null)}
        ownerId={user.id}
        factory={editing}
      />
    </div>
  );
}

interface FactoryDialogProps {
  open: boolean;
  onClose: () => void;
  ownerId: number;
  factory: FactoryDTO | null;
}

interface FormState {
  name: string;
  region: string;
  currency: string;
  employeeCount: string;
  productionType: string;
  description: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  region: "",
  currency: "UZS",
  employeeCount: "1",
  productionType: "",
  description: "",
};

function FactoryDialog({ open, onClose, ownerId, factory }: FactoryDialogProps) {
  const createMutation = useCreateFactoryMutation();
  const updateMutation = useUpdateFactoryMutation();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (factory) {
      setForm({
        name: factory.name,
        region: factory.region,
        currency: factory.currency,
        employeeCount: String(factory.employeeCount),
        productionType: factory.productionType,
        description: factory.description ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, factory]);

  const submitting = createMutation.isPending || updateMutation.isPending;

  const handleSave = () => {
    const name = form.name.trim();
    const region = form.region.trim();
    const currency = form.currency.trim();
    const productionType = form.productionType.trim();
    const employeeCount = Number(form.employeeCount);

    if (
      name.length < 2 ||
      name.length > 100 ||
      !region ||
      !currency ||
      !productionType ||
      !Number.isFinite(employeeCount) ||
      employeeCount < 1
    ) {
      toast.error(
        "Name 2–100 chars; region, currency, production type required; employees ≥ 1.",
      );
      return;
    }

    const payload: FactoryUpsertRequest = {
      name,
      region,
      currency,
      employeeCount,
      productionType,
      description: form.description || undefined,
    };

    const opts = {
      onSuccess: () => {
        toast.success(factory ? "Factory updated" : "Factory created");
        onClose();
      },
      onError: (e: Error) =>
        toast.error(e instanceof ApiError ? e.message : "Save failed"),
    };

    if (factory) {
      updateMutation.mutate({ id: factory.id, payload }, opts);
    } else {
      createMutation.mutate({ ownerId, payload }, opts);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle>{factory ? "Edit factory" : "New factory"}</DialogTitle>
          <DialogDescription>
            All fields are required except description.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Qatra Fabrika №1"
              maxLength={100}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Region</label>
              <Input
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="Toshkent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Currency</label>
              <Input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                placeholder="UZS"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Employees</label>
              <Input
                type="number"
                min={1}
                value={form.employeeCount}
                onChange={(e) => setForm({ ...form, employeeCount: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Production type</label>
              <Input
                value={form.productionType}
                onChange={(e) => setForm({ ...form, productionType: e.target.value })}
                placeholder="Knitwear"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} disabled={submitting}>
            {submitting ? "Saving…" : factory ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
