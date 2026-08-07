import { apiClient } from './client';
import type { Issue, Comment, IssueListResponse } from '../types';

/**
 * All calls to /api/v1/* as specified in the shared contract.
 * Every function returns the parsed response or throws ApiError on failure.
 */
export const issuesApi = {
  /**
   * GET /api/v1/issues[?status=…]
   * Returns { items, summary } where summary always reflects the full dataset.
   */
  list(status?: string): Promise<IssueListResponse> {
    const path =
      status && status !== 'all'
        ? `/api/v1/issues?status=${encodeURIComponent(status)}`
        : '/api/v1/issues';
    return apiClient.get<IssueListResponse>(path);
  },

  /**
   * GET /api/v1/issues/:id
   */
  get(id: string): Promise<Issue> {
    return apiClient.get<Issue>(`/api/v1/issues/${id}`);
  },

  /**
   * POST /api/v1/issues  →  201 Issue
   * 400 if title is empty/missing (server validates too).
   */
  create(title: string, description: string): Promise<Issue> {
    return apiClient.post<Issue>('/api/v1/issues', { title, description });
  },

  /**
   * PATCH /api/v1/issues/:id/status  →  200 updated Issue
   * 400 if status is unknown, 422 if transition is illegal, 404 if not found.
   */
  updateStatus(id: string, status: string): Promise<Issue> {
    return apiClient.patch<Issue>(`/api/v1/issues/${id}/status`, { status });
  },

  /**
   * GET /api/v1/issues/:id/comments  →  200 Comment[]
   * 404 if issue not found.
   */
  listComments(issueId: string): Promise<Comment[]> {
    return apiClient.get<Comment[]>(`/api/v1/issues/${issueId}/comments`);
  },

  /**
   * POST /api/v1/issues/:id/comments  →  201 Comment
   * 400 if body is empty, 404 if issue not found.
   */
  addComment(issueId: string, body: string): Promise<Comment> {
    return apiClient.post<Comment>(`/api/v1/issues/${issueId}/comments`, { body });
  },
};
