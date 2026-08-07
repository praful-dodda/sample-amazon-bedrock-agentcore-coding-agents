/**
 * Runtime address resolution.
 *
 * Priority (first match wins):
 *   1. ?endpoint=<url>  query parameter in the page URL
 *   2. window.__API_BASE  injected by the hosting server
 *   3. window.location.origin  (same-origin default – works with no config)
 *
 * The resolved base URL is shown in the UI header so the user can see
 * immediately which backend the page is talking to.
 */
declare global {
  interface Window {
    __API_BASE?: string;
  }
}

export function getBaseUrl(): string {
  // Priority 1 – explicit query override
  const params = new URLSearchParams(window.location.search);
  const override = params.get('endpoint');
  if (override) return override.replace(/\/$/, '');

  // Priority 2 – value injected by the host page
  if (window.__API_BASE) {
    return window.__API_BASE.replace(/\/$/, '');
  }

  // Priority 3 – same-origin default (works when the backend serves this page)
  return window.location.origin;
}

/**
 * Typed API error carrying the HTTP status code and the server's own error
 * message so the UI can display exactly what the backend said.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly serverMessage: string;

  constructor(status: number, body: { error: string }) {
    super(body.error);
    this.name = 'ApiError';
    this.status = status;
    this.serverMessage = body.error;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getBaseUrl();
  const url = `${base}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch (networkErr) {
    // Network-level failure (no connection, CORS preflight blocked, etc.)
    const message =
      networkErr instanceof Error ? networkErr.message : 'Network request failed';
    throw new ApiError(0, { error: `Cannot reach ${url}: ${message}` });
  }

  if (!response.ok) {
    let body: { error: string } = { error: `HTTP ${response.status}` };
    try {
      body = (await response.json()) as { error: string };
    } catch {
      // non-JSON error body; keep default
    }
    throw new ApiError(response.status, body);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
