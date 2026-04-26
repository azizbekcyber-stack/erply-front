import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import type { UserProductInput } from "../../data/userProducts";

interface AddProductDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: UserProductInput) => { ok: boolean; error?: string };
}

interface FormState {
  sku: string;
  daysRemaining: string;
  excessDays: string;
  forecastRisk: string;
  forecastReason: string;
  margin: string;
  revenue: string;
}

const EMPTY: FormState = {
  sku: "",
  daysRemaining: "",
  excessDays: "",
  forecastRisk: "",
  forecastReason: "",
  margin: "",
  revenue: "",
};

export function AddProductDialog({
  open,
  onClose,
  onSubmit,
}: AddProductDialogProps) {
  const [form, setForm] = useState<FormState>(EMPTY);

  useEffect(() => {
    if (!open) setForm(EMPTY);
  }, [open]);

  const update = <K extends keyof FormState>(key: K, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    if (!form.sku.trim()) {
      toast.error("Mahsulot nomini kiriting");
      return;
    }

    // Validate numeric ranges
    const days = numberOrNull(form.daysRemaining);
    const excess = numberOrNull(form.excessDays);
    const risk = numberOrNull(form.forecastRisk);
    const margin = numberOrNull(form.margin);
    const revenue = numberOrNull(form.revenue);

    if (risk != null && (risk < 0 || risk > 100)) {
      toast.error("Forecast risk 0–100 oralig'ida bo'lishi kerak");
      return;
    }
    if (margin != null && (margin < 0 || margin > 100)) {
      toast.error("Marja 0–100 oralig'ida bo'lishi kerak");
      return;
    }

    const result = onSubmit({
      sku: form.sku,
      daysRemaining: days,
      excessDays: excess,
      forecastRisk: risk,
      forecastReason: form.forecastReason.trim() || null,
      margin,
      revenue,
    });

    if (!result.ok) {
      toast.error(result.error ?? "Saqlab bo'lmadi");
      return;
    }

    toast.success("Mahsulot qo'shildi");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? null : onClose())}>
      <DialogContent className="bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle>Yangi mahsulot</DialogTitle>
          <DialogDescription>
            Mahsulot nomi majburiy. Boshqa maydonlarni keyin tahrirlashingiz mumkin —
            ma'lumot dashboard signallari bo'yicha aks etadi.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Field label="Mahsulot nomi (SKU)">
            <Input
              autoFocus
              value={form.sku}
              onChange={(e) => update("sku", e.target.value)}
              placeholder="Masalan: Polo Klassik Qora L"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Zaxira (kun)" hint="Tugayotgan bo'lsa">
              <Input
                type="number"
                min={0}
                value={form.daysRemaining}
                onChange={(e) => update("daysRemaining", e.target.value)}
                placeholder="—"
                className="font-mono"
              />
            </Field>
            <Field label="Ortiqcha (kun)" hint="Ortiqcha bo'lsa">
              <Input
                type="number"
                min={0}
                value={form.excessDays}
                onChange={(e) => update("excessDays", e.target.value)}
                placeholder="—"
                className="font-mono"
              />
            </Field>
          </div>

          <Field label="Forecast risk (%)" hint="0–100">
            <Input
              type="number"
              min={0}
              max={100}
              value={form.forecastRisk}
              onChange={(e) => update("forecastRisk", e.target.value)}
              placeholder="—"
              className="font-mono"
            />
          </Field>

          <Field label="Forecast sababi" hint="Ixtiyoriy">
            <Input
              value={form.forecastReason}
              onChange={(e) => update("forecastReason", e.target.value)}
              placeholder="Masalan: Mavsum o'tmoqda"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Marja (%)">
              <Input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={form.margin}
                onChange={(e) => update("margin", e.target.value)}
                placeholder="—"
                className="font-mono"
              />
            </Field>
            <Field label="Daromad (so'm)">
              <Input
                type="number"
                min={0}
                step="100000"
                value={form.revenue}
                onChange={(e) => update("revenue", e.target.value)}
                placeholder="—"
                className="font-mono"
              />
            </Field>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Bekor qilish</Button>
          <Button onClick={handleSave}>Saqlash</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy-900 mb-1">
        {label}
        {hint && (
          <span className="ml-2 text-[11px] text-text-tertiary font-normal">
            {hint}
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

function numberOrNull(s: string): number | null {
  const t = s.trim();
  if (!t) return null;
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}
