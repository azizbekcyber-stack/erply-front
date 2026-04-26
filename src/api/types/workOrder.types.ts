// Mirrors WorkOrderDTO + status flow from §6.3 / §7.

export type WorkOrderStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "ON_HOLD";

export interface WorkOrderDTO {
  id: number;
  workOrderNumber: string;
  styleId: number;
  styleName: string | null;
  factoryId: number;
  plannedQuantity: number;
  completedQuantity: number;
  defectiveQuantity: number;
  status: WorkOrderStatus;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  actualStartDate: string | null;
  actualEndDate: string | null;
  notes: string | null;
  completionPercentage: number;
  defectRate: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrderUpsertRequest {
  workOrderNumber: string;
  styleId: number;
  factoryId: number;
  plannedQuantity: number;
  plannedStartDate?: string;
  plannedEndDate?: string;
  notes?: string;
  // PUT also accepts these fields (Spec §6.3 update example)
  completedQuantity?: number;
  defectiveQuantity?: number;
  status?: WorkOrderStatus;
}
