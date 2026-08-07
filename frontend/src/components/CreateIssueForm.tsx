import { useState } from 'react';
import { issuesApi } from '../api/issues';
import { ApiError } from '../api/client';
import type { Issue } from '../types';

interface CreateIssueFormProps {
  onCreated: (issue: Issue) => void;
  onCancel: () => void;
}

/**
 * Modal form to create a new issue.
 *
 * Validates that `title` is non-empty client-side before submitting.
 * Any 400/server error is displayed verbatim from the backend response.
 */
export function CreateIssueForm({ onCreated, onCancel }: CreateIssueFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validateTitle(value: string): boolean {
    if (!value.trim()) {
      setTitleError('Title is required.');
      return false;
    }
    setTitleError(null);
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateTitle(title)) return;

    setServerError(null);
    setSubmitting(true);
    try {
      const issue = await issuesApi.create(title.trim(), description.trim());
      onCreated(issue);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.serverMessage);
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Close the modal when the backdrop is clicked
  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onCancel();
  }

  return (
    <div
      className="modal-backdrop"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-issue-heading"
    >
      <div className="modal">
        <form className="create-issue-form" onSubmit={handleSubmit} noValidate>
          <h2 id="create-issue-heading" className="create-issue-form__heading">
            New Issue
          </h2>

          <div className="form-field">
            <label htmlFor="issue-title" className="form-field__label">
              Title <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              className={`form-field__input${titleError ? ' form-field__input--error' : ''}`}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) validateTitle(e.target.value);
              }}
              onBlur={(e) => validateTitle(e.target.value)}
              placeholder="Short summary of the issue"
              aria-required="true"
              aria-describedby={titleError ? 'issue-title-error' : undefined}
              aria-invalid={titleError ? 'true' : undefined}
              disabled={submitting}
              autoFocus
            />
            {titleError && (
              <p id="issue-title-error" className="form-field__error" role="alert">
                {titleError}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="issue-description" className="form-field__label">
              Description
            </label>
            <textarea
              id="issue-description"
              className="form-field__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional context (optional)"
              rows={4}
              disabled={submitting}
            />
          </div>

          {serverError && (
            <div className="form-error" role="alert">
              <strong>Error:</strong> {serverError}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? 'Creating…' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
