import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listIssues } from '../api/client.js';
import { StatusBadge } from './StatusBadge.jsx';
import { LoadingRow } from './LoadingRow.jsx';
import { ErrorBanner } from './ErrorBanner.jsx';

const STATUSES = [
  { value: '',            label: 'All' },
  { value: 'open',        label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done',        label: 'Done' },
];

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * IssueList — calls GET /api/v1/issues?status= and renders a filterable list.
 *
 * Props:
 *   refreshKey?: number  — increment to trigger a re-fetch
 */
export function IssueList({ refreshKey = 0 }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listIssues(statusFilter || undefined);
      setIssues(result.items ?? []);
    } catch (err) {
      setError(err);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return (
    <div>
      {/* Filter bar */}
      <div className="issue-list__header">
        <span className="issue-list__filter-label" id="filter-label">Filter:</span>
        <div className="filter-tabs" role="group" aria-labelledby="filter-label">
          {STATUSES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`filter-tab${statusFilter === value ? ' filter-tab--active' : ''}`}
              onClick={() => setStatusFilter(value)}
              aria-pressed={statusFilter === value}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading && <LoadingRow label="Loading issues…" />}

      {!loading && error && (
        <div style={{ padding: 'var(--space-4)' }}>
          <ErrorBanner error={error} />
        </div>
      )}

      {!loading && !error && issues.length === 0 && (
        <div className="empty-state">
          {statusFilter
            ? `No issues with status "${statusFilter.replace('_', ' ')}".`
            : 'No issues yet. Create one above.'}
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list" aria-label="Issues">
          {issues.map(issue => (
            <li key={issue.id} style={{ listStyle: 'none' }}>
              <div
                className="issue-row"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/issues/${issue.id}`)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/issues/${issue.id}`);
                  }
                }}
                aria-label={`View issue: ${issue.title}`}
              >
                <div className="issue-row__main">
                  <div className="issue-row__title">{issue.title}</div>
                  <div className="issue-row__meta">
                    #{issue.id.slice(0, 8)} · {formatDate(issue.createdAt)}
                  </div>
                </div>
                <div className="issue-row__aside">
                  <StatusBadge status={issue.status} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
