import api from "../api";
import type { AlertCreateRequest, AlertDTO, KpiSummaryDTO } from "../types";

export const kpiService = {
  getSummary: async (factoryId: number): Promise<KpiSummaryDTO> => {
    const { data } = await api.get<KpiSummaryDTO>(`/kpi/summary/${factoryId}`);
    return data;
  },

  listAlerts: async (factoryId: number): Promise<AlertDTO[]> => {
    const { data } = await api.get<AlertDTO[]>(`/kpi/alerts/${factoryId}`);
    return data;
  },

  createAlert: async (
    factoryId: number,
    payload: AlertCreateRequest,
  ): Promise<AlertDTO> => {
    const { data } = await api.post<AlertDTO>(`/kpi/alerts/${factoryId}`, null, {
      params: payload,
    });
    return data;
  },

  dismissAlert: async (alertId: number): Promise<AlertDTO> => {
    const { data } = await api.post<AlertDTO>(`/kpi/alerts/${alertId}/dismiss`);
    return data;
  },
};
