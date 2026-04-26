/** Standard response envelope used by every Qatra ERP endpoint. */
export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
  timestamp: string;
}

/** Machine-readable error codes returned by the backend. */
export type ApiErrorCode =
  | "RESOURCE_NOT_FOUND"
  | "VALIDATION_ERROR"
  | "ILLEGAL_ARGUMENT"
  | "ACCESS_DENIED"
  | "INVALID_CREDENTIALS"
  | "TENANT_MISMATCH"
  | "INTERNAL_SERVER_ERROR"
  | "NETWORK_ERROR"
  // Open-ended: unknown server codes are still strings
  | (string & {});
