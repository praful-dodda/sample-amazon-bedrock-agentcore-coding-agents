import { useState } from 'react';
import { issuesApi } from '../api/issues';
import { ApiError } from '../api/client';
import type { Comment } from '../types';

interface AddCommentFormProps {
  issueId: string;
  /** Called with the newly created comment after a successful POST. May be async. */
  onAdded: (comment: Comment) => void | Promise<void>;
}

/**
 * Simple textarea form for adding a comment to an issue.
 *
 * Client-side: prevents empty submission.
 * Server-side errors (400 empty body, 404 issue not found) are displayed
 * verbatim from the backend { error } response shape.
 */
export function AddCommentForm({ issueId, onAdded }: AddCommentFormProps) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) {
      setError('Comment cannot be empty.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const comment = await issuesApi.addComment(issueId, body.trim());
      // Clear the textarea immediately so the user knows the comment was accepted
      setBody('');
      // Notify parent (may trigger a server reload; awaited for consistency)
      await onAdded(comment);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.serverMessage);
      } else {
        setError('Failed to add comment. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = body.trim().length > 0 && !submitting;

  return (
    <form
      className="add-comment-form"
      onSubmit={handleSubmit}
      noValidate
      data-testid="add-comment-form"
    >
      <div className="form-field">
        <label htmlFor="comment-body" className="form-field__label">
          Add a comment
        </label>
        <textarea
          id="comment-body"
          className="form-field__textarea"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error && e.target.value.trim()) setError(null);
          }}
          placeholder="Write a comment"
          rows={3}
          disabled={submitting}
          aria-describedby={error ? 'comment-body-error' : undefined}
          aria-invalid={error ? 'true' : undefined}
          data-testid="comment-body"
        />
      </div>
      {error && (
        <p id="comment-body-error" className="form-field__error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={!canSubmit}
          data-testid="submit-comment"
        >
          {submitting ? 'Posting…' : 'Post Comment'}
        </button>
      </div>
    </form>
  );
}
