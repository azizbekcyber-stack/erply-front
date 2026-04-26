// Mirrors KpiSummaryDTO + AlertDTO from §6.6 / §7.

export type AlertType = "INFO" | "WARNING" | "DANGER" | "SUCCESS";
export type AlertStatus = "ACTIVE" | "DISMISSED" | "ARCHIVED";

export interface AlertDTO {
  id: number;
  factoryId: number;
  title: string;
  description: string;
  type: AlertType;
  status: AlertStatus;
  metricName: string;
  metricValue: string;
  thresholdValue: string;
  createdAt: string;
  dismissedAt: string | null;
}

export interface KpiSummaryDTO {
  factoryId: number;
  costPerUnit: number | null;
  productionQuantity: number | null;
  defectRate: number | null;
  profitMargin: number | null;
  cpuTrend: number | null;
  productionTrend: number | null;
  defectTrend: number | null;
  profitTrend: number | null;
  /** "To'g'ri yo'nalishda" | "Noto'g'ri yo'nalishda" | "Diqqat kerak" | "No data" */
  compassVerdict: string;
  activeAlerts: AlertDTO[];
  snapshotTime: string;
}

export interface AlertCreateRequest {
  title: string;
  description: string;
  type: AlertType;
  metricName: string;
  metricValue: string;
  thresholdValue: string;
}
