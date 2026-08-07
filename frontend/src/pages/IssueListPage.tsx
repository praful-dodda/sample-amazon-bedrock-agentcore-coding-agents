import { useState, useEffect, useCallback } from 'react';
import type { Issue, IssueSummary, FilterStatus } from '../types';
import { issuesApi } from '../api/issues';
import { ApiError } from '../api/client';
import { StatusFilter } from '../components/StatusFilter';
import { StatusSummary } from '../components/StatusSummary';
import { IssueCard } from '../components/IssueCard';
import { CreateIssueForm } from '../components/CreateIssueForm';

/**
 * The main issue list view.
 *
 * Shows:
 *  - Per-status summary counts (always from the full unfiltered dataset)
 *  - A filter tab strip to narrow by status
 *  - The filtered list of issues
 *  - A "+ New Issue" button that opens the create form
 *
 * All three async states (loading / error / empty) are distinct.
 */
export function IssueListPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [summary, setSummary] = useState<IssueSummary | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const load = useCallback(async (status: FilterStatus) => {
    setLoading(true);
    setError(null);
    try {
      const data = await issuesApi.list(status === 'all' ? undefined : status);
      setIssues(data.items);
      setSummary(data.summary);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.serverMessage);
      } else {
        setError('Failed to load issues. Please check the API endpoint and your connection.');
      }
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  function handleFilterChange(status: FilterStatus) {
    setFilter(status);
  }

  function handleIssueCreated(issue: Issue) {
    setShowCreateForm(false);
    // Reload to pick up the new issue and updated summary counts
    load(filter);
    // Suppress unused-var lint if strict mode complains
    void issue;
  }

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Issues</h1>
        <button
          className="btn btn--primary"
          onClick={() => setShowCreateForm(true)}
          aria-expanded={showCreateForm}
        >
          + New Issue
        </button>
      </div>

      {summary && <StatusSummary summary={summary} />}

      <StatusFilter current={filter} onChange={handleFilterChange} />

      {loading && (
        <div className="loading-state" aria-live="polite" aria-busy="true">
          <span className="spinner" aria-hidden="true" />
          <span>Loading issues…</span>
        </div>
      )}

      {!loading && error && (
        <div className="error-state" role="alert">
          <strong>Could not load issues:</strong> {error}
        </div>
      )}

      {!loading && !error && issues.length === 0 && (
        <div className="empty-state">
          <p>
            {filter === 'all'
              ? 'No issues yet.'
              : `No issues with status "${filter.replace(/_/g, ' ')}".`}
          </p>
          {filter === 'all' && (
            <button
              className="btn btn--primary"
              onClick={() => setShowCreateForm(true)}
            >
              Create your first issue
            </button>
          )}
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <div className="issue-list" aria-label={`Issues (${issues.length})`}>
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}

      {showCreateForm && (
        <CreateIssueForm
          onCreated={handleIssueCreated}
          onCancel={() => setShowCreateForm(false)}
        />
      )}
    </div>
  );
}
