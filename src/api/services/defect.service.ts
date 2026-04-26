import api from "../api";
import type {
  DefectCreateRequest,
  DefectDTO,
  DefectUpdateRequest,
} from "../types";

export const defectService = {
  getById: async (id: number): Promise<DefectDTO> => {
    const { data } = await api.get<DefectDTO>(`/quality/defects/${id}`);
    return data;
  },

  listByWorkOrder: async (workOrderId: number): Promise<DefectDTO[]> => {
    const { data } = await api.get<DefectDTO[]>(
      `/quality/defects/work-order/${workOrderId}`,
    );
    return data;
  },

  listByFactory: async (factoryId: number): Promise<DefectDTO[]> => {
    const { data } = await api.get<DefectDTO[]>(
      `/quality/defects/factory/${factoryId}`,
    );
    return data;
  },

  create: async (payload: DefectCreateRequest): Promise<DefectDTO> => {
    const { data } = await api.post<DefectDTO>("/quality/defects", payload);
    return data;
  },

  update: async (
    id: number,
    payload: DefectUpdateRequest,
  ): Promise<DefectDTO> => {
    const { data } = await api.put<DefectDTO>(`/quality/defects/${id}`, payload);
    return data;
  },
};
