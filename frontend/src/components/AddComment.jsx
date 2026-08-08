import { useState } from 'react';
import { addComment } from '../api/client.js';
import { ErrorBanner } from './ErrorBanner.jsx';

/**
 * AddComment — calls POST /api/v1/issues/:id/comments.
 * Surfaces 422 validation errors inline.
 *
 * Props:
 *   issueId:      string
 *   onAdded:      (comment) => void — called after successful creation
 */
export function AddComment({ issueId, onAdded }) {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const bodyId = `add-comment-body-${issueId}`;
  const bodyError = error?.status === 422 ? error.message : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const comment = await addComment(issueId, body.trim());
      setBody('');
      onAdded?.(comment);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Add comment">
      <div className="stack stack--sm">
        <div className="form-group">
          <label htmlFor={bodyId} className="form-label form-label--required">
            Comment
          </label>
          <textarea
            id={bodyId}
            className="form-textarea"
            value={body}
            onChange={e => { setBody(e.target.value); setError(null); }}
            placeholder="Leave a comment…"
            rows={3}
            required
            aria-required="true"
            aria-invalid={bodyError ? 'true' : undefined}
            aria-describedby={bodyError ? `${bodyId}-error` : undefined}
            disabled={submitting}
          />
          {bodyError && (
            <span id={`${bodyId}-error`} role="alert" className="error-banner error-banner--inline">
              ⚠ {bodyError}
            </span>
          )}
        </div>

        {error && !bodyError && <ErrorBanner error={error} />}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--secondary btn--sm"
            disabled={submitting || !body.trim()}
          >
            {submitting ? (
              <>
                <span className="spinner spinner--sm" aria-hidden="true" />
                Posting…
              </>
            ) : 'Post Comment'}
          </button>
        </div>
      </div>
    </form>
  );
}
