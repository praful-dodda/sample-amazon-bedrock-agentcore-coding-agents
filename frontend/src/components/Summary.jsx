import { useState, useEffect, useCallback } from 'react';
import { getSummary } from '../api/client.js';
import { LoadingRow } from './LoadingRow.jsx';
import { ErrorBanner } from './ErrorBanner.jsx';

/**
 * Summary — calls GET /api/v1/summary and renders per-status counts.
 * Accepts an optional `refreshKey` prop to trigger a re-fetch (increment it
 * whenever an issue is created or its status changes).
 */
export function Summary({ refreshKey = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSummary();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  if (loading) {
    return (
      <div className="summary-bar">
        {['open', 'in_progress', 'done'].map(s => (
          <div key={s} className={`summary-stat summary-stat--${s}`}>
            <span className="summary-stat__count">—</span>
            <span className="summary-stat__label">{s.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorBanner error={error} />;
  }

  const stats = [
    { key: 'open',        label: 'Open' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'done',        label: 'Done' },
  ];

  return (
    <div className="summary-bar" role="region" aria-label="Issue status summary">
      {stats.map(({ key, label }) => (
        <div key={key} className={`summary-stat summary-stat--${key}`}>
          <span className="summary-stat__count">{data[key] ?? 0}</span>
          <span className="summary-stat__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
