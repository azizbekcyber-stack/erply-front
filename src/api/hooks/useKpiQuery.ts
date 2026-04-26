import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { kpiService } from "../services/kpi.service";
import type { AlertCreateRequest, AlertDTO, KpiSummaryDTO } from "../types";

export const kpiKeys = {
  all: ["kpi"] as const,
  summary: (factoryId: number) =>
    [...kpiKeys.all, "summary", factoryId] as const,
  alerts: (factoryId: number) =>
    [...kpiKeys.all, "alerts", factoryId] as const,
};

export const useKpiSummaryQuery = (factoryId: number | null | undefined) =>
  useQuery<KpiSummaryDTO>({
    queryKey: kpiKeys.summary(factoryId ?? 0),
    queryFn: () => kpiService.getSummary(factoryId as number),
    enabled: factoryId != null,
    staleTime: 30_000,
  });

export const useAlertsQuery = (factoryId: number | null | undefined) =>
  useQuery<AlertDTO[]>({
    queryKey: kpiKeys.alerts(factoryId ?? 0),
    queryFn: () => kpiService.listAlerts(factoryId as number),
    enabled: factoryId != null,
    staleTime: 15_000,
  });

export const useCreateAlertMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    AlertDTO,
    Error,
    { factoryId: number; payload: AlertCreateRequest }
  >({
    mutationFn: ({ factoryId, payload }) =>
      kpiService.createAlert(factoryId, payload),
    onSuccess: (alert) => {
      qc.invalidateQueries({ queryKey: kpiKeys.alerts(alert.factoryId) });
      qc.invalidateQueries({ queryKey: kpiKeys.summary(alert.factoryId) });
    },
  });
};

export const useDismissAlertMutation = () => {
  const qc = useQueryClient();
  return useMutation<AlertDTO, Error, number>({
    mutationFn: (alertId) => kpiService.dismissAlert(alertId),
    onSuccess: (alert) => {
      qc.invalidateQueries({ queryKey: kpiKeys.alerts(alert.factoryId) });
      qc.invalidateQueries({ queryKey: kpiKeys.summary(alert.factoryId) });
    },
  });
};
