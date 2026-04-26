import { useMutation } from "@tanstack/react-query";
import { uploadService } from "../services/upload.service";
import type { UploadResponse } from "../types";

/**
 * Uploads are write-only side effects with no cache to invalidate, so this is
 * a plain mutation hook with no key factory.
 */
export const useUploadDefectPhotoMutation = () =>
  useMutation<UploadResponse, Error, File>({
    mutationFn: (file) => uploadService.defectPhoto(file),
  });
