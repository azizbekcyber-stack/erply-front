// Mirrors DefectDTO from §6.5 / §7.

export type DefectSeverity = "LOW" | "MEDIUM" | "HIGH";

export interface DefectDTO {
  id: number;
  workOrderId: number;
  workOrderNumber: string;
  factoryId: number;
  defectType: string;
  defectDescription: string | null;
  quantity: number;
  detectedBy: string | null;
  detectionDate: string;
  severity: DefectSeverity;
  photoUrl: string | null;
  yoloConfidence: number | null;
  yoloBoundingBox: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DefectCreateRequest {
  workOrderId: number;
  factoryId: number;
  defectType: string;
  severity: DefectSeverity;
  defectDescription?: string;
  quantity?: number;
  photoUrl?: string;
  yoloConfidence?: number;
  yoloBoundingBox?: string;
  notes?: string;
}

export interface DefectUpdateRequest {
  defectDescription?: string;
  severity?: DefectSeverity;
  notes?: string;
}
