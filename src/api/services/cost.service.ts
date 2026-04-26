import api from "../api";
import type { CostEntryDTO, CostEntryUpsertRequest } from "../types";

export const costService = {
  getById: async (id: number): Promise<CostEntryDTO> => {
    const { data } = await api.get<CostEntryDTO>(`/costs/entries/${id}`);
    return data;
  },

  listByFactory: async (factoryId: number): Promise<CostEntryDTO[]> => {
    const { data } = await api.get<CostEntryDTO[]>(
      `/costs/entries/factory/${factoryId}`,
    );
    return data;
  },

  listByWeek: async (factoryId: number, week: string): Promise<CostEntryDTO[]> => {
    const { data } = await api.get<CostEntryDTO[]>(
      `/costs/entries/factory/${factoryId}/week/${week}`,
    );
    return data;
  },

  create: async (payload: CostEntryUpsertRequest): Promise<CostEntryDTO> => {
    const { data } = await api.post<CostEntryDTO>("/costs/entries", payload);
    return data;
  },

  update: async (
    id: number,
    payload: Partial<CostEntryUpsertRequest>,
  ): Promise<CostEntryDTO> => {
    const { data } = await api.put<CostEntryDTO>(`/costs/entries/${id}`, payload);
    return data;
  },

  submit: async (id: number): Promise<CostEntryDTO> => {
    const { data } = await api.post<CostEntryDTO>(`/costs/entries/${id}/submit`);
    return data;
  },

  approve: async (id: number): Promise<CostEntryDTO> => {
    const { data } = await api.post<CostEntryDTO>(`/costs/entries/${id}/approve`);
    return data;
  },
};
