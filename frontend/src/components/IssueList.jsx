import { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import StatusBadge from './StatusBadge.jsx';
import ErrorMessage from './ErrorMessage.jsx';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

/**
 * IssueList — filterable list of issues.
 * Consumes: GET /api/issues[?status=...] → Issue[]
 *
 * @param {{ refreshKey: number, onSelectIssue: (id: string) => void }} props
 */
export default function IssueList({ refreshKey, onSelectIssue }) {
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api.issues
      .list(filter || undefined)
      .then((data) => {
        if (!cancelled) {
          setIssues(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filter, refreshKey]);

  return (
    <div className="issue-list">
      <div className="issue-list-header">
        <h2>Issues</h2>
        <div
          className="filter-tabs"
          role="tablist"
          aria-label="Filter issues by status"
        >
          {STATUS_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              className={`filter-tab${filter === value ? ' filter-tab--active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading" aria-live="polite">
          Loading issues…
        </div>
      )}

      {error && <ErrorMessage message={error} />}

      {!loading && !error && issues.length === 0 && (
        <div className="empty-state">
          {filter
            ? `No issues with status "${filter.replace('_', ' ')}".`
            : 'No issues yet. Create one to get started.'}
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list-items" aria-label="Issue list">
          {issues.map((issue) => (
            <li key={issue.id} className="issue-list-item">
              <button
                className="issue-list-item-btn"
                onClick={() => onSelectIssue(issue.id)}
                aria-label={`View issue: ${issue.title}`}
              >
                <div className="issue-list-item-main">
                  <span className="issue-list-item-title">{issue.title}</span>
                  <StatusBadge status={issue.status} />
                </div>
                <div className="issue-list-item-meta">
                  <span className="issue-list-item-id">
                    #{issue.id.slice(0, 8)}
                  </span>
                  <span className="issue-list-item-date">
                    {new Date(issue.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
