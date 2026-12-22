import { useAuthStore } from "@/store/useAuthStore";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000/api/v1";

const REFRESH_EXCLUDED_ENDPOINTS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/google",
  "/auth/refresh",
  "/auth/logout",
]);

let refreshPromise: Promise<boolean> | null = null;

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

function isRefreshEligible(endpoint: string): boolean {
  const path = endpoint.split("?")[0];
  return !REFRESH_EXCLUDED_ENDPOINTS.has(path);
}

/**
 * Single-flight session refresh lock to prevent concurrent refresh-token rotation races.
 */
async function refreshSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        useAuthStore.getState().clearAuth();
        return false;
      }

      const payload = await res.json().catch(() => ({ success: false }));
      if (payload?.success === false) {
        useAuthStore.getState().clearAuth();
        return false;
      }

      return true;
    } catch {
      useAuthStore.getState().clearAuth();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Typed fetch wrapper with credentials included for HttpOnly cookie sessions
 * and single-flight automatic access-token refresh on eligible 401 responses.
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {},
  hasRetried = false
): Promise<T> {
  const { body, headers, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && !hasRetried && isRefreshEligible(endpoint)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiFetch<T>(endpoint, options, true);
    }
  }

  const payload = await response.json().catch(() => ({
    success: false,
    message: "Unexpected response from server",
  }));

  if (!response.ok || payload.success === false) {
    throw new ApiClientError(
      payload.message || `Request failed with status ${response.status}`,
      response.status,
      payload.errors
    );
  }

  return payload as T;
}
