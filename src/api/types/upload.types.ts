// Mirrors the upload endpoint response shape from §9.

export interface UploadResponse {
  /** Server-relative or absolute URL to the stored file. */
  photoUrl: string;
}

/** Categories of uploads supported by the API. */
export type UploadKind = "defects";
