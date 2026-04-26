import api from "../api";
import type { UploadResponse } from "../types";

export const uploadService = {
  /**
   * POST /uploads/defects — multipart upload of a defect photo.
   * Returns the stored photoUrl that should be saved on the DefectDTO.
   */
  defectPhoto: async (file: File): Promise<UploadResponse> => {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post<UploadResponse>("/uploads/defects", form, {
      // Let the browser set Content-Type with the multipart boundary.
      headers: { "Content-Type": undefined as unknown as string },
    });
    return data;
  },
};
