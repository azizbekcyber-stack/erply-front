import { DragEvent, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "../../../lib/utils";

interface FileDropZoneProps {
  /** Comma-separated extensions/MIME types (e.g. ".xlsx,.xls"). */
  accept?: string;
  /** Max size in bytes. Defaults to 10 MB. */
  maxBytes?: number;
  selected: File | null;
  onSelect: (file: File | null) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

export function FileDropZone({
  accept = ".xlsx,.xls",
  maxBytes = 10 * 1024 * 1024,
  selected,
  onSelect,
  onError,
  disabled,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const allowed = accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const validate = (file: File): string | null => {
    if (allowed.length > 0) {
      const lower = file.name.toLowerCase();
      const ok = allowed.some((ext) =>
        ext.startsWith(".") ? lower.endsWith(ext) : file.type === ext,
      );
      if (!ok) return `Faqat ${accept} fayllari ruxsat etilgan`;
    }
    if (file.size > maxBytes) {
      const mb = (maxBytes / (1024 * 1024)).toFixed(0);
      return `Fayl hajmi ${mb} MB dan oshmasligi kerak`;
    }
    return null;
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const err = validate(file);
    if (err) {
      onError?.(err);
      return;
    }
    onSelect(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  if (selected) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-[10px] border border-border-default bg-cream-50">
        <div className="w-10 h-10 rounded-[8px] bg-blue-100 text-blue-600 flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-navy-900 truncate">
            {selected.name}
          </div>
          <div className="text-xs text-text-tertiary">
            {(selected.size / 1024).toFixed(1)} KB
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelect(null)}
          disabled={disabled}
          className="p-2 rounded-[6px] hover:bg-cream-100 text-text-tertiary hover:text-danger-600 transition-colors disabled:opacity-50"
          aria-label="Bekor qilish"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!disabled) inputRef.current?.click();
        }
      }}
      className={cn(
        "rounded-[14px] border-2 border-dashed p-8 text-center cursor-pointer transition-all",
        dragOver
          ? "border-blue-600 bg-blue-100/40"
          : "border-border-default bg-cream-50/40 hover:bg-cream-50",
        disabled && "opacity-50 cursor-not-allowed",
      )}
    >
      <div className="mx-auto w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
        <Upload className="w-5 h-5" />
      </div>
      <div className="text-sm font-semibold text-navy-900">
        Faylni shu yerga tashlang yoki bosing
      </div>
      <div className="text-xs text-text-tertiary mt-1">
        {accept} · max {(maxBytes / (1024 * 1024)).toFixed(0)} MB
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
