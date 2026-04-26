// Mirrors CostEntryDTO + status flow from §6.4 / §7.

export type CostEntryStatus = "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";

export interface CostEntryDTO {
  id: number;
  factoryId: number;
  entryDate: string;
  entryWeek: string;
  materialsCost: number;
  laborCost: number;
  electricityCost: number;
  overheadCost: number;
  maintenanceCost: number;
  totalCost: number;
  productionQuantity: number;
  costPerUnit: number;
  status: CostEntryStatus;
  notes: string | null;
  attachmentPath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CostEntryUpsertRequest {
  factoryId: number;
  materialsCost: number;
  laborCost: number;
  electricityCost: number;
  overheadCost: number;
  maintenanceCost: number;
  productionQuantity: number;
  notes?: string;
}
