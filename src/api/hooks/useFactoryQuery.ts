import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { factoryService } from "../services/factory.service";
import type { FactoryDTO, FactoryUpsertRequest } from "../types";

export const factoryKeys = {
  all: ["factories"] as const,
  detail: (id: number) => [...factoryKeys.all, "detail", id] as const,
  byOwner: (ownerId: number) => [...factoryKeys.all, "owner", ownerId] as const,
};

export const useFactoryQuery = (id: number | null | undefined) =>
  useQuery<FactoryDTO>({
    queryKey: factoryKeys.detail(id ?? 0),
    queryFn: () => factoryService.getById(id as number),
    enabled: id != null,
    staleTime: 60_000,
  });

export const useFactoriesByOwnerQuery = (ownerId: number | null | undefined) =>
  useQuery<FactoryDTO[]>({
    queryKey: factoryKeys.byOwner(ownerId ?? 0),
    queryFn: () => factoryService.listByOwner(ownerId as number),
    enabled: ownerId != null,
    staleTime: 60_000,
  });

export const useCreateFactoryMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    FactoryDTO,
    Error,
    { ownerId: number; payload: FactoryUpsertRequest }
  >({
    mutationFn: ({ ownerId, payload }) => factoryService.create(ownerId, payload),
    onSuccess: (factory) => {
      qc.invalidateQueries({ queryKey: factoryKeys.byOwner(factory.ownerId) });
      qc.setQueryData(factoryKeys.detail(factory.id), factory);
    },
  });
};

export const useUpdateFactoryMutation = () => {
  const qc = useQueryClient();
  return useMutation<
    FactoryDTO,
    Error,
    { id: number; payload: Partial<FactoryUpsertRequest> }
  >({
    mutationFn: ({ id, payload }) => factoryService.update(id, payload),
    onSuccess: (factory) => {
      qc.setQueryData(factoryKeys.detail(factory.id), factory);
      qc.invalidateQueries({ queryKey: factoryKeys.byOwner(factory.ownerId) });
    },
  });
};
