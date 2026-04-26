import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileSpreadsheet,
} from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { FileDropZone } from "../../components/expenses/FileDropZone";
import { DataTable, type DataTableColumn } from "../../components/expenses/DataTable";
import {
  ApiError,
  useDownloadTemplateMutation,
  useImportExcelMutation,
  type ImportError,
  type ImportSummary,
} from "../../../api";

type Step = "intro" | "upload" | "result";

export function ExpenseImportPage() {
  const navigate = useNavigate();
  const importMutation = useImportExcelMutation();
  const downloadTemplate = useDownloadTemplateMutation();
  const [step, setStep] = useState<Step>("intro");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportSummary | null>(null);

  const handleDownloadTemplate = () => {
    downloadTemplate.mutate(undefined, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "expense-template.xlsx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      onError: (e) =>
        toast.error(e instanceof ApiError ? e.message : "Shablonni yuklab bo'lmadi"),
    });
  };

  const handleUpload = () => {
    if (!file) return;
    setProgress(0);
    importMutation.mutate(
      {
        file,
        onUploadProgress: (p) => setProgress(p),
      },
      {
        onSuccess: (data) => {
          setResult(data);
          setStep("result");
          toast.success(`${data.successCount} yozuv import qilindi`);
        },
        onError: (e) =>
          toast.error(e instanceof ApiError ? e.message : "Import muvaffaqiyatsiz"),
      },
    );
  };

  const reset = () => {
    setFile(null);
    setProgress(0);
    setResult(null);
    setStep("upload");
  };

  return (
    <div className="p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/app/expenses")}>
          <ArrowLeft className="w-4 h-4" /> Ro'yxat
        </Button>
        <h1 className="text-3xl font-bold text-navy-900" style={{ fontFamily: "Manrope" }}>
          Excel'dan import
        </h1>
      </div>

      <Stepper current={step} />

      {step === "intro" && (
        <IntroStep
          downloading={downloadTemplate.isPending}
          onDownload={handleDownloadTemplate}
          onContinue={() => setStep("upload")}
        />
      )}

      {step === "upload" && (
        <UploadStep
          file={file}
          progress={progress}
          uploading={importMutation.isPending}
          onSelect={setFile}
          onUpload={handleUpload}
          onBack={() => setStep("intro")}
        />
      )}

      {step === "result" && result && (
        <ResultStep
          result={result}
          onReset={reset}
          onClose={() => navigate("/app/expenses")}
        />
      )}
    </div>
  );
}

function Stepper({ current }: { current: Step }) {
  const steps: { id: Step; label: string }[] = [
    { id: "intro", label: "Shablon" },
    { id: "upload", label: "Yuklash" },
    { id: "result", label: "Natija" },
  ];
  const idx = steps.findIndex((s) => s.id === current);
  return (
    <div className="flex items-center gap-2">
      {steps.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                done
                  ? "bg-success-600 text-white"
                  : active
                    ? "bg-blue-600 text-white"
                    : "bg-cream-100 text-text-tertiary"
              }`}
            >
              {done ? "✓" : i + 1}
            </div>
            <span
              className={`text-sm font-medium ${active ? "text-navy-900" : "text-text-tertiary"}`}
            >
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className="w-8 h-px bg-border-default mx-1" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function IntroStep({
  downloading,
  onDownload,
  onContinue,
}: {
  downloading: boolean;
  onDownload: () => void;
  onContinue: () => void;
}) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-blue-100 text-blue-600 flex items-center justify-center">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy-900">Excel shabloni</h2>
          <p className="text-sm text-text-tertiary">
            Quyidagi ustunlar bilan to'ldiring va keyingi qadamda yuklang.
          </p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2 text-sm">
        <li>• <strong>documentDate</strong> — yyyy-mm-dd</li>
        <li>• <strong>productName</strong></li>
        <li>• <strong>category</strong> — ixtiyoriy</li>
        <li>• <strong>unit</strong> — dona, kg, …</li>
        <li>• <strong>quantity</strong> — son ( . separator)</li>
        <li>• <strong>unitPrice</strong> — son</li>
        <li>• <strong>supplier</strong> — ixtiyoriy</li>
        <li>• <strong>expenseType</strong> — KIRIM yoki CHIQIM</li>
        <li>• <strong>description</strong> — ixtiyoriy</li>
      </ul>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" disabled={downloading} onClick={onDownload}>
          <Download className="w-4 h-4" />{" "}
          {downloading ? "Yuklanmoqda…" : "Shablonni yuklab olish"}
        </Button>
        <Button onClick={onContinue}>Davom etish</Button>
      </div>
    </Card>
  );
}

function UploadStep({
  file,
  progress,
  uploading,
  onSelect,
  onUpload,
  onBack,
}: {
  file: File | null;
  progress: number;
  uploading: boolean;
  onSelect: (file: File | null) => void;
  onUpload: () => void;
  onBack: () => void;
}) {
  return (
    <Card className="space-y-4">
      <FileDropZone
        accept=".xlsx,.xls"
        selected={file}
        onSelect={onSelect}
        onError={(m) => toast.error(m)}
        disabled={uploading}
      />

      {uploading && (
        <div>
          <div className="flex items-center justify-between text-xs text-text-secondary mb-1">
            <span>Yuklanmoqda…</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-between gap-2">
        <Button variant="ghost" onClick={onBack} disabled={uploading}>
          Orqaga
        </Button>
        <Button onClick={onUpload} disabled={!file || uploading}>
          {uploading ? "Yuborilmoqda…" : "Yuklash"}
        </Button>
      </div>
    </Card>
  );
}

function ResultStep({
  result,
  onReset,
  onClose,
}: {
  result: ImportSummary;
  onReset: () => void;
  onClose: () => void;
}) {
  const exportErrors = () => {
    if (!result.errors.length) return;
    const ws = XLSX.utils.json_to_sheet(result.errors);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Errors");
    XLSX.writeFile(wb, `import-errors-${result.importBatchId}.xlsx`);
  };

  const errorColumns: DataTableColumn<ImportError>[] = [
    {
      key: "row",
      header: "Qator",
      align: "right",
      cell: (r) => <span className="font-mono">{r.row}</span>,
    },
    { key: "field", header: "Maydon", cell: (r) => r.field },
    { key: "message", header: "Xato", cell: (r) => r.message },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <div className="text-xs uppercase tracking-wide text-text-tertiary">
          Import batch
        </div>
        <div className="font-mono text-sm text-navy-900 mt-1 break-all">
          {result.importBatchId}
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        <ResultCard
          label="Jami qatorlar"
          value={result.totalRows}
          icon={<FileSpreadsheet className="w-5 h-5" />}
          tone="neutral"
        />
        <ResultCard
          label="Muvaffaqiyatli"
          value={result.successCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
        <ResultCard
          label="Xato"
          value={result.failedCount}
          icon={<XCircle className="w-5 h-5" />}
          tone={result.failedCount > 0 ? "danger" : "neutral"}
        />
      </div>

      {result.failedCount > 0 && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="danger">Xatolar</Badge>
              <span className="text-sm text-text-secondary">
                {result.errors.length} ta qator import qilinmadi
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={exportErrors}>
              <Download className="w-4 h-4" /> Xatolarni Excel'ga eksport
            </Button>
          </div>
          <DataTable<ImportError>
            columns={errorColumns}
            data={result.errors}
            rowKey={(e) => `${e.row}-${e.field}`}
          />
        </Card>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw className="w-4 h-4" /> Yana yuklash
        </Button>
        <Button onClick={onClose}>Ro'yxatga qaytish</Button>
      </div>
    </div>
  );
}

function ResultCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "neutral" | "success" | "danger";
}) {
  const colors: Record<string, string> = {
    neutral: "bg-cream-50 text-navy-900 border-border-default",
    success: "bg-success-100/40 text-success-600 border-success-100",
    danger: "bg-danger-100/40 text-danger-600 border-danger-100",
  };
  return (
    <div className={`rounded-[14px] border p-4 ${colors[tone]}`}>
      <div className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </div>
      <div className="font-mono text-3xl font-bold text-navy-900 mt-2">
        {value}
      </div>
    </div>
  );
}
