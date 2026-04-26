import { Input } from "../ui/Input";

interface DateRangePickerProps {
  from: string | undefined;
  to: string | undefined;
  onChange: (range: { from: string | undefined; to: string | undefined }) => void;
  fromLabel?: string;
  toLabel?: string;
}

export function DateRangePicker({
  from,
  to,
  onChange,
  fromLabel = "Dan",
  toLabel = "Gacha",
}: DateRangePickerProps) {
  return (
    <div className="flex items-end gap-2">
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-1">
          {fromLabel}
        </label>
        <Input
          type="date"
          value={from ?? ""}
          onChange={(e) => onChange({ from: e.target.value || undefined, to })}
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-text-secondary mb-1">
          {toLabel}
        </label>
        <Input
          type="date"
          value={to ?? ""}
          onChange={(e) => onChange({ from, to: e.target.value || undefined })}
        />
      </div>
    </div>
  );
}
