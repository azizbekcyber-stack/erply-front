import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import type { ApiEnvelope } from "./types";

const DEFAULT_BASE_URL = "http://localhost:8080/api/v1";

const baseURL: string =
  (import.meta.env.VITE_API_URL as string | undefined) ?? DEFAULT_BASE_URL;

export const EXPENSES_BASE_URL: string =
  (import.meta.env.VITE_EXPENSES_BASE_URL as string | undefined) ?? baseURL;

// ---------- Token storage ----------
// All token I/O lives here. Components and hooks must never read or write
// tokens directly — they go through services that call these helpers.

const TOKEN_KEY = "qatra.token";
const REFRESH_TOKEN_KEY = "qatra.refreshToken";

const isBrowser = typeof window !== "undefined";

export function getToken(): string | null {
  if (!isBrowser) return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (!isBrowser) return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (!isBrowser) return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string | null): void {
  if (!isBrowser) return;
  if (token) window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
  else window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function clearToken(): void {
  setToken(null);
  setRefreshToken(null);
}

// ---------- Normalized error ----------

export class ApiError extends Error {
  status: number;
  errorCode: string | null;
  data: unknown;
  constructor(
    message: string,
    status: number,
    errorCode: string | null,
    data: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
    this.data = data;
  }
}

// ---------- Unauthorized handling ----------
// The app may register a custom handler (e.g., to call React Router's
// navigate). If none is registered we fall back to a hard redirect.

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function handleUnauthorized(): void {
  clearToken();
  if (unauthorizedHandler) {
    unauthorizedHandler();
    return;
  }
  if (isBrowser && !window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
}

// ---------- Axios instance ----------

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  // 30s default — adjust per request if needed
  timeout: 30_000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

function unwrapEnvelope<T>(response: AxiosResponse<ApiEnvelope<T> | T>): AxiosResponse<T> {
  const body = response.data as ApiEnvelope<T> | T;
  if (
    body !== null &&
    typeof body === "object" &&
    "success" in (body as object) &&
    "data" in (body as object)
  ) {
    const env = body as ApiEnvelope<T>;
    if (env.success === false) {
      throw new ApiError(
        env.message || "Request failed",
        response.status,
        env.errorCode,
        env.data,
      );
    }
    response.data = env.data as T;
  }
  return response as AxiosResponse<T>;
}

api.interceptors.response.use(
  (response) => unwrapEnvelope(response),
  (error: AxiosError<unknown>) => {
    if (error.response?.status === 401) {
      handleUnauthorized();
    }

    const status = error.response?.status ?? 0;
    const body = error.response?.data;

    // Try to extract the most informative message we can from the body.
    // Backends in this project return one of:
    //   - The Qatra envelope: { success:false, message, errorCode, data }
    //   - Spring's default error: { timestamp, status, error, message, path }
    //   - A plain string / HTML error page
    let message = error.message || "Network error";
    let errorCode: string | null = error.code ?? "NETWORK_ERROR";
    let data: unknown = null;

    if (body && typeof body === "object") {
      const obj = body as Record<string, unknown>;
      if (typeof obj.message === "string" && obj.message.length > 0) {
        message = obj.message;
      } else if (typeof obj.error === "string") {
        message = obj.error;
      }
      if (typeof obj.errorCode === "string") errorCode = obj.errorCode;
      data = obj.data ?? body;
    } else if (typeof body === "string" && body.length > 0 && body.length < 500) {
      // Plain-text or short HTML body — surface it directly.
      message = body;
    } else if (status >= 500) {
      message = `Server error (${status})`;
    } else if (status > 0) {
      message = `Request failed (${status})`;
    }

    // Always log the raw server response so devs can see Spring's stack
    // trace / error JSON without opening the Network tab.
    if (status >= 400 && import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error(
        `[api] ${error.config?.method?.toUpperCase() ?? "GET"} ${error.config?.url} → ${status}`,
        body,
      );
    }

    throw new ApiError(message, status, errorCode, data);
  },
);

export default api;
