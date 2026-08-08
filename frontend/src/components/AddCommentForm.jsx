import { useState } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * AddCommentForm — form to post a comment on an issue.
 * Consumes: POST /api/issues/:id/comments → Comment (201)
 *
 * Validates locally that the body is non-empty, and also surfaces backend
 * errors (400 empty body, 404 issue not found).
 *
 * @param {{ issueId: string, onAdded: () => void }} props
 */
export default function AddCommentForm({ issueId, onAdded }) {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!body.trim()) {
      setError('Comment cannot be empty.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await api.comments.create(issueId, body.trim());
      setBody('');
      onAdded();
    } catch (err) {
      // Surface backend error (400, 404, etc.)
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="add-comment-form">
      <h4>Add a Comment</h4>

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor={`comment-body-${issueId}`} className="visually-hidden">
            Comment text
          </label>
          <textarea
            id={`comment-body-${issueId}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment…"
            rows={3}
            disabled={submitting}
            aria-label="Comment text"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || !body.trim()}
          aria-label="Submit comment"
        >
          {submitting ? 'Posting…' : 'Post Comment'}
        </button>
      </form>
    </div>
  );
}
