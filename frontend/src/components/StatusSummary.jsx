import { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * StatusSummary — per-status count display.
 * Consumes: GET /api/issues/summary → { open, in_progress, done }
 *
 * @param {{ refreshKey: number }} props
 *   refreshKey  increment to re-fetch (e.g. after an issue is created or advanced)
 */
export default function StatusSummary({ refreshKey }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api.issues
      .summary()
      .then((data) => {
        if (!cancelled) {
          setSummary(data);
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
  }, [refreshKey]);

  return (
    <section className="status-summary" aria-label="Issue status summary">
      <h2 className="sidebar-section-title">Summary</h2>

      {loading && (
        <div className="loading loading--small" aria-live="polite">
          Loading…
        </div>
      )}

      {error && <ErrorMessage message={error} />}

      {!loading && !error && summary && (
        <dl className="summary-grid">
          <div className="summary-item summary-item--open">
            <dt>Open</dt>
            <dd>{summary.open}</dd>
          </div>
          <div className="summary-item summary-item--in_progress">
            <dt>In Progress</dt>
            <dd>{summary.in_progress}</dd>
          </div>
          <div className="summary-item summary-item--done">
            <dt>Done</dt>
            <dd>{summary.done}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
