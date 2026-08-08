import { useState } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * CreateIssueForm — form to create a new issue.
 * Consumes: POST /api/issues → Issue (201)
 *
 * Validates locally that title is non-empty before submitting, but also
 * surfaces the backend's own 400 error if the server rejects it.
 *
 * @param {{ onCreated: () => void, onCancel: () => void }} props
 */
export default function CreateIssueForm({ onCreated, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError('Title is required and cannot be empty.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await api.issues.create(title.trim(), description.trim());
      onCreated();
    } catch (err) {
      // Show the backend's own error message (400, etc.)
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="create-issue-form">
      <h2>Create New Issue</h2>

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="new-issue-title">
            Title <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="new-issue-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short, descriptive title"
            required
            aria-required="true"
            disabled={submitting}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label htmlFor="new-issue-description">Description</label>
          <textarea
            id="new-issue-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional — provide context, steps to reproduce, acceptance criteria…"
            rows={5}
            disabled={submitting}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating…' : 'Create Issue'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
