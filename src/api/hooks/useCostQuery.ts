import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { costService } from "../services/cost.service";
import type { CostEntryDTO, CostEntryUpsertRequest } from "../types";

export const costKeys = {
  all: ["costs"] as const,
  detail: (id: number) => [...costKeys.all, "detail", id] as const,
  byFactory: (factoryId: number) =>
    [...costKeys.all, "factory", factoryId] as const,
  byWeek: (factoryId: number, week: string) =>
    [...costKeys.all, "factory", factoryId, "week", week] as const,
};

export const useCostEntryQuery = (id: number | null | undefined) =>
  useQuery<CostEntryDTO>({
    queryKey: costKeys.detail(id ?? 0),
    queryFn: () => costService.getById(id as number),
    enabled: id != null,
  });

export const useCostEntriesByFactoryQuery = (
  factoryId: number | null | undefined,
) =>
  useQuery<CostEntryDTO[]>({
    queryKey: costKeys.byFactory(factoryId ?? 0),
    queryFn: () => costService.listByFactory(factoryId as number),
    enabled: factoryId != null,
  });

export const useCostEntriesByWeekQuery = (
  factoryId: number | null | undefined,
  week: string | null | undefined,
) =>
  useQuery<CostEntryDTO[]>({
    queryKey: costKeys.byWeek(factoryId ?? 0, week ?? ""),
    queryFn: () => costService.listByWeek(factoryId as number, week as string),
    enabled: factoryId != null && !!week,
  });

const invalidateForFactory = (
  qc: ReturnType<typeof useQueryClient>,
  factoryId: number,
) => {
  qc.invalidateQueries({ queryKey: costKeys.byFactory(factoryId) });
  qc.invalidateQueries({
    predicate: (q) =>
      Array.isArray(q.queryKey) &&
      q.queryKey[0] === "costs" &&
      q.queryKey[1] === "factory" &&
      q.queryKey[2] === factoryId,
  });
};

export const useCreateCostEntryMutation = () => {
  const qc = useQueryClient();
  return useMutation<CostEntryDTO, Error, CostEntryUpsertRequest>({
    mutationFn: costService.create,
    onSuccess: (entry) => {
      qc.setQueryData(costKeys.detail(entry.id), entry);
      invalidateForFactory(qc, entry.factoryId);
    },
  });
};

export const useUpdateCostEntryMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    CostEntryDTO,
    Error,
    { id: number; payload: Partial<CostEntryUpsertRequest> }
  >({
    mutationFn: ({ id, payload }) => costService.update(id, payload),
    onSuccess: (entry) => {
      qc.setQueryData(costKeys.detail(entry.id), entry);
      invalidateForFactory(qc, entry.factoryId);
    },
  });
};

export const useSubmitCostEntryMutation = () => {
  const qc = useQueryClient();
  return useMutation<CostEntryDTO, Error, number>({
    mutationFn: (id) => costService.submit(id),
    onSuccess: (entry) => {
      qc.setQueryData(costKeys.detail(entry.id), entry);
      invalidateForFactory(qc, entry.factoryId);
    },
  });
};

export const useApproveCostEntryMutation = () => {
  const qc = useQueryClient();
  return useMutation<CostEntryDTO, Error, number>({
    mutationFn: (id) => costService.approve(id),
    onSuccess: (entry) => {
      qc.setQueryData(costKeys.detail(entry.id), entry);
      invalidateForFactory(qc, entry.factoryId);
    },
  });
};
