import { useState } from 'react';
import type { Issue } from '../types';
import { nextStatus, TRANSITION_LABELS } from '../types';
import { issuesApi } from '../api/issues';
import { ApiError } from '../api/client';

interface StatusTransitionProps {
  issue: Issue;
  onUpdated: (issue: Issue) => void;
}

/**
 * Shows the single legal next-status action for an issue, or a "complete"
 * notice if the issue is already done. Any rejection (400/422/404) from the
 * backend is surfaced verbatim – no silent swallowing.
 */
export function StatusTransition({ issue, onUpdated }: StatusTransitionProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = nextStatus(issue.status);
  const label = next ? TRANSITION_LABELS[issue.status] : null;

  if (!next) {
    return (
      <p className="status-transition__complete">
        This issue is <strong>done</strong> — no further transitions possible.
      </p>
    );
  }

  async function handleTransition() {
    if (!next) return;
    setError(null);
    setLoading(true);
    try {
      const updated = await issuesApi.updateStatus(issue.id, next);
      onUpdated(updated);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.serverMessage);
      } else {
        setError('Failed to update status. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="status-transition">
      <button
        className="btn btn--primary"
        onClick={handleTransition}
        disabled={loading}
        aria-describedby={error ? 'transition-error' : undefined}
      >
        {loading ? 'Updating…' : label}
      </button>
      {error && (
        <p id="transition-error" className="status-transition__error" role="alert">
          <strong>Error:</strong> {error}
        </p>
      )}
    </div>
  );
}
