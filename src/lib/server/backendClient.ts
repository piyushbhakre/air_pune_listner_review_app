export interface BackendRequestOptions {
  method?: string;
  body?: string;
  token?: string;
  search?: string;
}

export interface BackendResult<T = unknown> {
  status: number;
  ok: boolean;
  data: T;
}

export function getBackendBaseUrl(): string {
  const configured = process.env.BACKEND_API_URL?.trim() || "http://localhost:3000";
  return configured.replace(/\/+$/, "");
}

export async function callBackend<T = unknown>(
  backendPath: string,
  options: BackendRequestOptions = {}
): Promise<BackendResult<T>> {
  const { method = "GET", body, token, search = "" } = options;
  const normalizedPath = backendPath.startsWith("/") ? backendPath : `/${backendPath}`;
  const targetUrl = `${getBackendBaseUrl()}${normalizedPath}${search}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(targetUrl, {
      method,
      headers,
      body: method !== "GET" && method !== "HEAD" ? body : undefined,
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") ?? "";
    let parsed: unknown = null;

    if (contentType.includes("application/json")) {
      parsed = await response.json().catch(() => ({ message: "Invalid JSON response from backend" }));
    } else {
      const text = await response.text().catch(() => "");
      parsed = text ? { message: text } : {};
    }

    return {
      status: response.status,
      ok: response.ok,
      data: parsed as T,
    };
  } catch {
    return {
      status: 502,
      ok: false,
      data: {
        message: "Unable to connect to the AIR backend server. Please verify it is running.",
      } as T,
    };
  }
}
