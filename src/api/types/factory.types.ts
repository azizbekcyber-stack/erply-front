// Mirrors FactoryDTO and the factory upsert payload from §6.2 / §7.

export interface FactoryDTO {
  id: number;
  name: string;
  region: string;
  currency: string;
  employeeCount: number;
  productionType: string;
  description: string | null;
  isActive: boolean;
  ownerId: number;
  ownerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface FactoryUpsertRequest {
  name: string;
  region: string;
  currency: string;
  employeeCount: number;
  productionType: string;
  description?: string;
}
