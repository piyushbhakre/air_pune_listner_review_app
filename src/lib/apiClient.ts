import { isPublicAuthPath } from "@/lib/auth/accessRules";

export const SESSION_STORAGE_KEY = "air_user_session";
export const SESSION_CLEARED_EVENT = "air:session-cleared";

export class ApiClientError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiRequestOptions {
  signal?: AbortSignal;
  skipAuthRedirect?: boolean;
}

function toBffUrl(path: string): string {
  if (path.startsWith("/api/")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api${normalized}`;
}

function extractErrorMessage(payload: unknown, fallbackStatus: number): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim().length > 0) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim().length > 0) {
      return record.error;
    }
  }
  return `Request failed with status ${fallbackStatus}`;
}

function handleUnauthorizedOnClient(skipAuthRedirect?: boolean): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  window.dispatchEvent(new Event(SESSION_CLEARED_EVENT));

  if (!skipAuthRedirect && !isPublicAuthPath(window.location.pathname)) {
    window.location.replace("/login");
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: ApiRequestOptions = {}
): Promise<T> {
  const url = toBffUrl(path);
  const isAuthAttempt = url.startsWith("/api/auth/login") || url.startsWith("/api/auth/signup");

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
    cache: "no-store",
    signal: options.signal,
  });

  const contentType = response.headers.get("content-type") ?? "";
  let payload: unknown = null;

  if (contentType.includes("application/json")) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    payload = text ? { message: text } : null;
  }

  if (!response.ok) {
    if ((response.status === 401 || response.status === 403) && !isAuthAttempt) {
      handleUnauthorizedOnClient(options.skipAuthRedirect);
    }

    throw new ApiClientError(
      extractErrorMessage(payload, response.status),
      response.status,
      payload
    );
  }

  return payload as T;
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return request<T>("GET", path, undefined, options);
  },
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return request<T>("POST", path, body, options);
  },
  put<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return request<T>("PUT", path, body, options);
  },
  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return request<T>("PATCH", path, body, options);
  },
  delete<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return request<T>("DELETE", path, undefined, options);
  },
};
