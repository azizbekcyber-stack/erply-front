import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workOrderService } from "../services/workOrder.service";
import type {
  WorkOrderDTO,
  WorkOrderStatus,
  WorkOrderUpsertRequest,
} from "../types";

export const workOrderKeys = {
  all: ["workOrders"] as const,
  detail: (id: number) => [...workOrderKeys.all, "detail", id] as const,
  byFactory: (factoryId: number) =>
    [...workOrderKeys.all, "factory", factoryId] as const,
  activeByFactory: (factoryId: number) =>
    [...workOrderKeys.all, "factory", factoryId, "active"] as const,
};

export const useWorkOrderQuery = (id: number | null | undefined) =>
  useQuery<WorkOrderDTO>({
    queryKey: workOrderKeys.detail(id ?? 0),
    queryFn: () => workOrderService.getById(id as number),
    enabled: id != null,
  });

export const useWorkOrdersByFactoryQuery = (
  factoryId: number | null | undefined,
) =>
  useQuery<WorkOrderDTO[]>({
    queryKey: workOrderKeys.byFactory(factoryId ?? 0),
    queryFn: () => workOrderService.listByFactory(factoryId as number),
    enabled: factoryId != null,
  });

export const useActiveWorkOrdersQuery = (
  factoryId: number | null | undefined,
) =>
  useQuery<WorkOrderDTO[]>({
    queryKey: workOrderKeys.activeByFactory(factoryId ?? 0),
    queryFn: () => workOrderService.listActiveByFactory(factoryId as number),
    enabled: factoryId != null,
  });

const invalidateFactoryLists = (qc: ReturnType<typeof useQueryClient>, factoryId: number) => {
  qc.invalidateQueries({ queryKey: workOrderKeys.byFactory(factoryId) });
  qc.invalidateQueries({ queryKey: workOrderKeys.activeByFactory(factoryId) });
};

export const useCreateWorkOrderMutation = () => {
  const qc = useQueryClient();
  return useMutation<WorkOrderDTO, Error, WorkOrderUpsertRequest>({
    mutationFn: workOrderService.create,
    onSuccess: (wo) => {
      qc.setQueryData(workOrderKeys.detail(wo.id), wo);
      invalidateFactoryLists(qc, wo.factoryId);
    },
  });
};

export const useUpdateWorkOrderMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    WorkOrderDTO,
    Error,
    { id: number; payload: Partial<WorkOrderUpsertRequest> }
  >({
    mutationFn: ({ id, payload }) => workOrderService.update(id, payload),
    onSuccess: (wo) => {
      qc.setQueryData(workOrderKeys.detail(wo.id), wo);
      invalidateFactoryLists(qc, wo.factoryId);
    },
  });
};

export const useSetWorkOrderStatusMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    WorkOrderDTO,
    Error,
    { id: number; status: WorkOrderStatus }
  >({
    mutationFn: ({ id, status }) => workOrderService.setStatus(id, status),
    onSuccess: (wo) => {
      qc.setQueryData(workOrderKeys.detail(wo.id), wo);
      invalidateFactoryLists(qc, wo.factoryId);
    },
  });
};
