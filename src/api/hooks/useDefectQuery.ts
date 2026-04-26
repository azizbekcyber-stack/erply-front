import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { defectService } from "../services/defect.service";
import type {
  DefectCreateRequest,
  DefectDTO,
  DefectUpdateRequest,
} from "../types";

export const defectKeys = {
  all: ["defects"] as const,
  detail: (id: number) => [...defectKeys.all, "detail", id] as const,
  byWorkOrder: (workOrderId: number) =>
    [...defectKeys.all, "workOrder", workOrderId] as const,
  byFactory: (factoryId: number) =>
    [...defectKeys.all, "factory", factoryId] as const,
};

export const useDefectQuery = (id: number | null | undefined) =>
  useQuery<DefectDTO>({
    queryKey: defectKeys.detail(id ?? 0),
    queryFn: () => defectService.getById(id as number),
    enabled: id != null,
  });

export const useDefectsByWorkOrderQuery = (
  workOrderId: number | null | undefined,
) =>
  useQuery<DefectDTO[]>({
    queryKey: defectKeys.byWorkOrder(workOrderId ?? 0),
    queryFn: () => defectService.listByWorkOrder(workOrderId as number),
    enabled: workOrderId != null,
  });

export const useDefectsByFactoryQuery = (
  factoryId: number | null | undefined,
) =>
  useQuery<DefectDTO[]>({
    queryKey: defectKeys.byFactory(factoryId ?? 0),
    queryFn: () => defectService.listByFactory(factoryId as number),
    enabled: factoryId != null,
  });

const invalidateRelated = (
  qc: ReturnType<typeof useQueryClient>,
  defect: DefectDTO,
) => {
  qc.invalidateQueries({ queryKey: defectKeys.byFactory(defect.factoryId) });
  qc.invalidateQueries({ queryKey: defectKeys.byWorkOrder(defect.workOrderId) });
};

export const useCreateDefectMutation = () => {
  const qc = useQueryClient();
  return useMutation<DefectDTO, Error, DefectCreateRequest>({
    mutationFn: defectService.create,
    onSuccess: (defect) => {
      qc.setQueryData(defectKeys.detail(defect.id), defect);
      invalidateRelated(qc, defect);
    },
  });
};

export const useUpdateDefectMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    DefectDTO,
    Error,
    { id: number; payload: DefectUpdateRequest }
  >({
    mutationFn: ({ id, payload }) => defectService.update(id, payload),
    onSuccess: (defect) => {
      qc.setQueryData(defectKeys.detail(defect.id), defect);
      invalidateRelated(qc, defect);
    },
  });
};
