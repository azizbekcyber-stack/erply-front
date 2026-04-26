import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { MoneyDisplay } from "../../components/expenses/MoneyDisplay";
import {
  COMMON_UNITS,
  expenseFormSchema,
  type ExpenseFormValues,
} from "./expense-schema";

interface ExpenseFormProps {
  defaultValues?: Partial<ExpenseFormValues>;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (values: ExpenseFormValues) => void;
  onCancel: () => void;
}

export function ExpenseForm({
  defaultValues,
  submitting,
  submitLabel,
  onSubmit,
  onCancel,
}: ExpenseFormProps) {
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: useMemo(
      () => ({
        documentDate: new Date().toISOString().slice(0, 10),
        expenseType: "CHIQIM",
        productName: "",
        category: "",
        unit: "dona",
        quantity: 1,
        unitPrice: 0,
        supplier: "",
        description: "",
        ...defaultValues,
      }),
      [defaultValues],
    ),
    mode: "onSubmit",
  });

  // Reset when defaultValues actually change (edit mode loads asynchronously)
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        documentDate: new Date().toISOString().slice(0, 10),
        expenseType: "CHIQIM",
        productName: "",
        category: "",
        unit: "dona",
        quantity: 1,
        unitPrice: 0,
        supplier: "",
        description: "",
        ...defaultValues,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  const quantity = form.watch("quantity");
  const unitPrice = form.watch("unitPrice");
  const total =
    Number.isFinite(quantity) && Number.isFinite(unitPrice)
      ? Number(quantity) * Number(unitPrice)
      : 0;

  const expenseType = form.watch("expenseType");
  const unit = form.watch("unit");

  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-6 max-w-2xl"
    >
      <Card className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Sana" error={errors.documentDate?.message}>
            <Input type="date" {...form.register("documentDate")} />
          </Field>

          <Field label="Operatsiya turi" error={errors.expenseType?.message}>
            <div className="flex gap-2">
              {(["KIRIM", "CHIQIM"] as const).map((opt) => {
                const active = expenseType === opt;
                return (
                  <label
                    key={opt}
                    className={`flex-1 px-3 py-2 rounded-[10px] border text-sm font-semibold text-center cursor-pointer transition-all ${
                      active
                        ? opt === "KIRIM"
                          ? "border-success-600 bg-success-100 text-success-600"
                          : "border-danger-600 bg-danger-100 text-danger-600"
                        : "border-border-default text-text-secondary hover:bg-cream-50"
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt}
                      className="sr-only"
                      checked={active}
                      onChange={() => form.setValue("expenseType", opt)}
                    />
                    {opt}
                  </label>
                );
              })}
            </div>
          </Field>
        </div>

        <Field label="Tovar nomi" error={errors.productName?.message}>
          <Input {...form.register("productName")} placeholder="Masalan: Paxta ipi" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Kategoriya" error={errors.category?.message}>
            <Input {...form.register("category")} placeholder="Ixtiyoriy" />
          </Field>
          <Field label="O'lchov birligi" error={errors.unit?.message}>
            <Select
              value={unit}
              onValueChange={(v) => form.setValue("unit", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMMON_UNITS.map((u) => (
                  <SelectItem key={u} value={u}>
                    {u}
                  </SelectItem>
                ))}
                {!COMMON_UNITS.includes(unit as (typeof COMMON_UNITS)[number]) && unit && (
                  <SelectItem value={unit}>{unit}</SelectItem>
                )}
              </SelectContent>
            </Select>
            <Input
              className="mt-2"
              placeholder="Yoki o'z birligingizni yozing"
              value={
                COMMON_UNITS.includes(unit as (typeof COMMON_UNITS)[number])
                  ? ""
                  : unit
              }
              onChange={(e) => form.setValue("unit", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Miqdor" error={errors.quantity?.message}>
            <Input
              type="number"
              step="0.01"
              {...form.register("quantity", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Birlik narxi" error={errors.unitPrice?.message}>
            <Input
              type="number"
              step="0.01"
              {...form.register("unitPrice", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Jami summa">
            <div className="px-4 py-2.5 rounded-[10px] border border-border-default bg-cream-50 h-[42px] flex items-center">
              <MoneyDisplay value={total} />
            </div>
          </Field>
        </div>

        <Field label="Yetkazib beruvchi" error={errors.supplier?.message}>
          <Input {...form.register("supplier")} placeholder="Ixtiyoriy" />
        </Field>

        <Field label="Izoh" error={errors.description?.message}>
          <textarea
            {...form.register("description")}
            className="w-full px-4 py-2.5 rounded-[10px] border border-border-default bg-card text-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all min-h-[80px] resize-none"
            placeholder="Ixtiyoriy"
          />
        </Field>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={submitting}
        >
          Bekor qilish
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saqlanmoqda…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy-900 mb-1">
        {label}
      </label>
      {children}
      {error && <div className="text-xs text-danger-600 mt-1">{error}</div>}
    </div>
  );
}
