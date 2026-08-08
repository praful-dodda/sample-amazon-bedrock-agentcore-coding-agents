import { useState } from 'react';
import { createIssue } from '../api/client.js';
import { ErrorBanner } from './ErrorBanner.jsx';

/**
 * CreateIssueForm — calls POST /api/v1/issues.
 * Surfaces 422 validation errors inline.
 *
 * Props:
 *   onCreated: (issue) => void  — called after successful creation
 */
export function CreateIssueForm({ onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const titleId = 'create-issue-title';
  const descId  = 'create-issue-description';
  const titleError = error?.status === 422 ? error.message : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSubmitting(true);

    try {
      const issue = await createIssue(title.trim(), description);
      setTitle('');
      setDescription('');
      setSuccess(true);
      onCreated?.(issue);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Create new issue">
      <div className="stack">
        <div className="form-group">
          <label htmlFor={titleId} className="form-label form-label--required">
            Title
          </label>
          <input
            id={titleId}
            type="text"
            className="form-input"
            value={title}
            onChange={e => { setTitle(e.target.value); setError(null); }}
            placeholder="Short, clear summary of the issue"
            required
            aria-required="true"
            aria-invalid={titleError ? 'true' : undefined}
            aria-describedby={titleError ? `${titleId}-error` : undefined}
            disabled={submitting}
            autoFocus
          />
          {titleError && (
            <span id={`${titleId}-error`} role="alert" className="error-banner error-banner--inline">
              ⚠ {titleError}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor={descId} className="form-label">
            Description
          </label>
          <textarea
            id={descId}
            className="form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Steps to reproduce, expected behaviour, context…"
            rows={4}
            disabled={submitting}
          />
          <span className="form-hint">Optional. Markdown-style formatting is preserved.</span>
        </div>

        {/* Non-422 errors (network, server, etc.) */}
        {error && !titleError && <ErrorBanner error={error} />}

        {success && (
          <div role="status" aria-live="polite" className="notice-banner">
            Issue created successfully.
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || !title.trim()}
          >
            {submitting ? (
              <>
                <span className="spinner spinner--sm" aria-hidden="true" />
                Creating…
              </>
            ) : 'Create Issue'}
          </button>
        </div>
      </div>
    </form>
  );
}
