import api from "../api";
import type { FactoryDTO, FactoryUpsertRequest } from "../types";

export const factoryService = {
  getById: async (id: number): Promise<FactoryDTO> => {
    const { data } = await api.get<FactoryDTO>(`/factories/${id}`);
    return data;
  },

  listByOwner: async (ownerId: number): Promise<FactoryDTO[]> => {
    const { data } = await api.get<FactoryDTO[]>(`/factories/owner/${ownerId}`);
    return data;
  },

  create: async (
    ownerId: number,
    payload: FactoryUpsertRequest,
  ): Promise<FactoryDTO> => {
    const { data } = await api.post<FactoryDTO>("/factories", payload, {
      params: { ownerId },
    });
    return data;
  },

  update: async (
    id: number,
    payload: Partial<FactoryUpsertRequest>,
  ): Promise<FactoryDTO> => {
    const { data } = await api.put<FactoryDTO>(`/factories/${id}`, payload);
    return data;
  },
};
