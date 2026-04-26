import api from "../api";
import type {
  WorkOrderDTO,
  WorkOrderStatus,
  WorkOrderUpsertRequest,
} from "../types";

export const workOrderService = {
  getById: async (id: number): Promise<WorkOrderDTO> => {
    const { data } = await api.get<WorkOrderDTO>(`/production/work-orders/${id}`);
    return data;
  },

  listByFactory: async (factoryId: number): Promise<WorkOrderDTO[]> => {
    const { data } = await api.get<WorkOrderDTO[]>(
      `/production/work-orders/factory/${factoryId}`,
    );
    return data;
  },

  listActiveByFactory: async (factoryId: number): Promise<WorkOrderDTO[]> => {
    const { data } = await api.get<WorkOrderDTO[]>(
      `/production/work-orders/factory/${factoryId}/active`,
    );
    return data;
  },

  create: async (payload: WorkOrderUpsertRequest): Promise<WorkOrderDTO> => {
    const { data } = await api.post<WorkOrderDTO>(
      "/production/work-orders",
      payload,
    );
    return data;
  },

  update: async (
    id: number,
    payload: Partial<WorkOrderUpsertRequest>,
  ): Promise<WorkOrderDTO> => {
    const { data } = await api.put<WorkOrderDTO>(
      `/production/work-orders/${id}`,
      payload,
    );
    return data;
  },

  setStatus: async (
    id: number,
    status: WorkOrderStatus,
  ): Promise<WorkOrderDTO> => {
    const { data } = await api.patch<WorkOrderDTO>(
      `/production/work-orders/${id}/status`,
      null,
      { params: { status } },
    );
    return data;
  },
};
