import { cn } from "../../../lib/utils";

const formatter = new Intl.NumberFormat("uz-UZ", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

interface MoneyDisplayProps {
  value: number | null | undefined;
  suffix?: string | null;
  className?: string;
  /** Tone affects color: 'positive' = green, 'negative' = red, 'auto' = sign-based. */
  tone?: "neutral" | "positive" | "negative" | "auto";
}

export function MoneyDisplay({
  value,
  suffix = "so'm",
  className,
  tone = "neutral",
}: MoneyDisplayProps) {
  if (value == null || Number.isNaN(value)) {
    return <span className={cn("font-mono text-text-tertiary", className)}>—</span>;
  }
  let toneClass = "";
  if (tone === "positive") toneClass = "text-success-600";
  else if (tone === "negative") toneClass = "text-danger-600";
  else if (tone === "auto") {
    toneClass =
      value > 0 ? "text-success-600" : value < 0 ? "text-danger-600" : "";
  }
  return (
    <span className={cn("font-mono", toneClass, className)}>
      {formatter.format(value)}
      {suffix ? ` ${suffix}` : ""}
    </span>
  );
}
