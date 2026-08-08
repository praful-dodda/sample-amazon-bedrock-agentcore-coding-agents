import { useState } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * Legal status transitions as defined in the shared contract.
 * open → in_progress → done (terminal)
 *
 * These are used to determine which button label and next state to show.
 * The backend enforces the actual transition rules; this is UI-only.
 */
const NEXT_STATUS = {
  open: 'in_progress',
  in_progress: 'done',
  done: null,
};

const TRANSITION_BUTTON_LABELS = {
  in_progress: 'Start Progress',
  done: 'Mark as Done',
};

/**
 * StatusTransition — control to advance an issue through its lifecycle.
 * Consumes: PATCH /api/issues/:id/status → Issue (200)
 *
 * Shows the next valid status transition as a button.
 * Surfaces 409 "illegal transition" errors from the backend.
 *
 * @param {{ issue: Issue, onStatusChanged: (updated: Issue) => void }} props
 */
export default function StatusTransition({ issue, onStatusChanged }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const nextStatus = NEXT_STATUS[issue.status];

  async function handleAdvance() {
    if (!nextStatus) return;
    setSubmitting(true);
    setError(null);

    try {
      const updated = await api.issues.updateStatus(issue.id, nextStatus);
      onStatusChanged(updated);
    } catch (err) {
      // Surfaces 400 (invalid status), 404 (not found), 409 (illegal transition)
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="status-transition">
      {error && <ErrorMessage message={error} />}

      {nextStatus ? (
        <button
          className="btn btn-secondary"
          onClick={handleAdvance}
          disabled={submitting}
          aria-label={`Advance issue status to ${nextStatus.replace('_', ' ')}`}
        >
          {submitting
            ? 'Updating…'
            : (TRANSITION_BUTTON_LABELS[nextStatus] ??
              `Move to ${nextStatus.replace('_', ' ')}`)
          }
        </button>
      ) : (
        <p className="status-terminal">
          This issue is <strong>done</strong> and cannot be advanced further.
        </p>
      )}
    </div>
  );
}
