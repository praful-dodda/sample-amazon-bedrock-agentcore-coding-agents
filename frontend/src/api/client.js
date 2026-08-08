/**
 * API client for the Issue Tracker backend.
 *
 * API base URL resolution (first match wins):
 *   1. ?endpoint= query parameter  — explicit per-request override
 *   2. window.__API_BASE_URL       — injected by the host page at runtime
 *   3. import.meta.env.VITE_API_BASE_URL — build-time env var (optional)
 *   4. window.location.origin      — same-origin default (works when the
 *                                    backend serves this page)
 *
 * Never bake a host or port into this file. The Vite dev server proxies /api
 * to the backend during development so that same-origin calls work on :3000.
 */

export function getApiBase() {
  if (typeof window === 'undefined') return '';

  // 1. Explicit query-parameter override: ?endpoint=https://api.example.com
  const params = new URLSearchParams(window.location.search);
  const qp = params.get('endpoint');
  if (qp) return qp.replace(/\/$/, '');

  // 2. Runtime global injected by the host page before the bundle loads
  if (window.__API_BASE_URL) {
    return String(window.__API_BASE_URL).replace(/\/$/, '');
  }

  // 3. Build-time environment variable (VITE_ prefix required by Vite)
  const envBase = import.meta.env.VITE_API_BASE_URL;
  if (envBase) return String(envBase).replace(/\/$/, '');

  // 4. Default: page's own origin — works with no configuration when the
  //    backend serves the built static files, and when the Vite dev server
  //    proxies /api to the backend.
  return window.location.origin;
}

export class ApiError extends Error {
  /**
   * @param {number} status  HTTP status code (0 = network error)
   * @param {string} message Human-readable error from the backend's { error } field
   * @param {string} url     The URL that was called
   */
  constructor(status, message, url) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
  }
}

/**
 * Core fetch wrapper. Resolves the base URL at call time, sets JSON headers,
 * and surfaces the backend's { error } field on 4xx/5xx responses.
 *
 * @param {string} path    Path relative to the API base (e.g. '/api/issues')
 * @param {RequestInit} [options]
 * @returns {Promise<any>} Parsed JSON body
 * @throws {ApiError}
 */
async function request(path, options = {}) {
  const base = getApiBase();
  const url = `${base}${path}`;

  let res;
  try {
    res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch (err) {
    throw new ApiError(
      0,
      `Network error reaching ${url}: ${err.message}`,
      url,
    );
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(res.status, `Non-JSON response from ${url}`, url);
  }

  if (!res.ok) {
    // Surface the backend's own error message from { error: string }
    throw new ApiError(
      res.status,
      data.error || `Request failed with status ${res.status}`,
      url,
    );
  }

  return data;
}

/**
 * Typed API methods, one per backend endpoint.
 */
export const api = {
  issues: {
    /** GET /api/issues[?status=...] → Issue[] */
    list(status) {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      return request(`/api/issues${qs}`);
    },

    /** GET /api/issues/summary → { open, in_progress, done } */
    summary() {
      return request('/api/issues/summary');
    },

    /** GET /api/issues/:id → Issue */
    get(id) {
      return request(`/api/issues/${encodeURIComponent(id)}`);
    },

    /** POST /api/issues → Issue (201) */
    create(title, description) {
      return request('/api/issues', {
        method: 'POST',
        body: JSON.stringify({ title, description }),
      });
    },

    /** PATCH /api/issues/:id/status → Issue (200) */
    updateStatus(id, status) {
      return request(`/api/issues/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
  },

  comments: {
    /** GET /api/issues/:issueId/comments → Comment[] */
    list(issueId) {
      return request(`/api/issues/${encodeURIComponent(issueId)}/comments`);
    },

    /** POST /api/issues/:issueId/comments → Comment (201) */
    create(issueId, body) {
      return request(`/api/issues/${encodeURIComponent(issueId)}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      });
    },
  },
};
