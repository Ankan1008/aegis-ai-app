import { getTokens, setTokens, clearTokens } from "./tokenStore";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8000/api/v1";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Concurrent requests that each hit a 401 must not each trigger their own
// refresh call — coalesce them into a single in-flight refresh.
let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  const { refreshToken } = getTokens();
  if (!refreshToken) return false;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!res.ok) {
          clearTokens();
          return false;
        }
        const data = await res.json();
        setTokens({ accessToken: data.access_token, refreshToken: data.refresh_token });
        return true;
      } catch {
        clearTokens();
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

function buildHeaders(existing: HeadersInit | undefined, body: BodyInit | null | undefined): Headers {
  const { accessToken } = getTokens();
  const headers = new Headers(existing);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (body && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

/** Low-level fetch wrapper: injects the bearer token and transparently
 * retries once via refresh on a 401. Callers that need the raw Response
 * (e.g. SSE streaming) use this directly; apiJson() wraps it for the
 * common JSON request/response case. */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const headers = buildHeaders(options.headers, options.body);
  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (response.status === 401 && path !== "/auth/refresh" && path !== "/auth/login") {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const retryHeaders = buildHeaders(options.headers, options.body);
      return fetch(`${BASE_URL}${path}`, { ...options, headers: retryHeaders });
    }
  }

  return response;
}

export async function apiJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await apiFetch(path, options);
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // response wasn't JSON — keep the default message
    }
    throw new ApiError(res.status, detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}
