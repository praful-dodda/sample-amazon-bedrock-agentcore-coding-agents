/**
 * API client for the issue tracker.
 *
 * Base URL resolution order (first match wins):
 *   1. `?endpoint=<url>` query parameter in the current page URL
 *   2. `window.__API_BASE__` — injected by the host page at deploy time
 *   3. `window.location.origin` — same-origin default; works when the backend
 *      serves this page directly (no configuration required)
 */

function resolveBaseUrl() {
  // 1. Explicit query-parameter override
  const params = new URLSearchParams(window.location.search);
  const qp = params.get('endpoint');
  if (qp) return qp.replace(/\/$/, '');

  // 2. Host-page injection
  if (typeof window.__API_BASE__ === 'string' && window.__API_BASE__) {
    return window.__API_BASE__.replace(/\/$/, '');
  }

  // 3. Same-origin default
  return window.location.origin;
}

// Export as a function so the URL is read at call time (not module load time),
// which lets tests or host pages set it after the module is imported.
export function getApiBase() {
  return resolveBaseUrl();
}

// ---- Low-level fetch helpers ------------------------------------------------

async function request(method, path, body) {
  const base = getApiBase();
  const url = `${base}/api/v1${path}`;

  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, opts);
  } catch (networkErr) {
    throw new ApiError(0, 'NETWORK_ERROR', `Network request failed for ${url}: ${networkErr.message}`);
  }

  if (!response.ok) {
    let errBody;
    try {
      errBody = await response.json();
    } catch {
      throw new ApiError(response.status, 'PARSE_ERROR', `HTTP ${response.status} — could not parse error response`);
    }
    const code = errBody?.error?.code ?? 'API_ERROR';
    const message = errBody?.error?.message ?? JSON.stringify(errBody);
    throw new ApiError(response.status, code, message);
  }

  // 204 No Content
  if (response.status === 204) return null;
  return response.json();
}

// ---- Typed error class -------------------------------------------------------

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// ---- Issue endpoints --------------------------------------------------------

/** POST /api/v1/issues → Issue */
export function createIssue(title, description) {
  return request('POST', '/issues', { title, description });
}

/** GET /api/v1/issues?status= → { items: Issue[] } */
export function listIssues(status) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return request('GET', `/issues${qs}`);
}

/** GET /api/v1/issues/:id → Issue */
export function getIssue(id) {
  return request('GET', `/issues/${encodeURIComponent(id)}`);
}

/** PATCH /api/v1/issues/:id/status → Issue */
export function advanceStatus(id, status) {
  return request('PATCH', `/issues/${encodeURIComponent(id)}/status`, { status });
}

// ---- Comment endpoints ------------------------------------------------------

/** POST /api/v1/issues/:id/comments → Comment */
export function addComment(issueId, body) {
  return request('POST', `/issues/${encodeURIComponent(issueId)}/comments`, { body });
}

/** GET /api/v1/issues/:id/comments → { items: Comment[] } */
export function listComments(issueId) {
  return request('GET', `/issues/${encodeURIComponent(issueId)}/comments`);
}

// ---- Summary endpoint -------------------------------------------------------

/** GET /api/v1/summary → { open, in_progress, done } */
export function getSummary() {
  return request('GET', '/summary');
}
