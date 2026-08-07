import { useState } from 'react';
import { advanceStatus } from '../api/client.js';
import { StatusBadge } from './StatusBadge.jsx';
import { ErrorBanner } from './ErrorBanner.jsx';

const NEXT_STATUS = {
  open:        'in_progress',
  in_progress: 'done',
};

const NEXT_LABEL = {
  open:        'Move to In Progress',
  in_progress: 'Mark as Done',
};

/**
 * StatusAdvance — advances an issue's status via PATCH /api/v1/issues/:id/status.
 * Displays 409 rejection messages (illegal transitions) inline.
 *
 * Props:
 *   issue:       Issue object with `id` and `status`
 *   onAdvanced:  (updatedIssue) => void — called after a successful transition
 */
export function StatusAdvance({ issue, onAdvanced }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const next = NEXT_STATUS[issue?.status];
  const label = NEXT_LABEL[issue?.status];

  if (!next) {
    // Terminal state — done has no next
    return (
      <div className="status-advance">
        <div className="status-advance__current">
          <StatusBadge status={issue.status} />
          <span className="status-advance__arrow" aria-hidden="true">
            — no further transitions
          </span>
        </div>
      </div>
    );
  }

  async function handleAdvance() {
    setError(null);
    setSubmitting(true);
    try {
      const updated = await advanceStatus(issue.id, next);
      onAdvanced?.(updated);
    } catch (err) {
      // Both 409 (illegal transition) and 422 (invalid status) surface here
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="status-advance">
      <div className="status-advance__current cluster">
        <span>Current:</span>
        <StatusBadge status={issue.status} />
        <span className="status-advance__arrow" aria-hidden="true">→</span>
        <StatusBadge status={next} />
      </div>

      <button
        type="button"
        className="btn btn--primary btn--sm"
        onClick={handleAdvance}
        disabled={submitting}
        aria-label={label}
      >
        {submitting ? (
          <>
            <span className="spinner spinner--sm" aria-hidden="true" />
            Updating…
          </>
        ) : label}
      </button>

      {error && (
        <ErrorBanner error={error} className="error-banner--inline" />
      )}
    </div>
  );
}
