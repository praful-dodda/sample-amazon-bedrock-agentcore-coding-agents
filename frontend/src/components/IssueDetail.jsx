import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';
import StatusBadge from './StatusBadge.jsx';
import StatusTransition from './StatusTransition.jsx';
import AddCommentForm from './AddCommentForm.jsx';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * IssueDetail — full view for a single issue with comments.
 * Consumes:
 *   GET /api/issues/:id          → Issue
 *   GET /api/issues/:id/comments → Comment[]
 *   (delegates to StatusTransition for PATCH /api/issues/:id/status)
 *   (delegates to AddCommentForm for POST /api/issues/:id/comments)
 *
 * @param {{
 *   issueId: string,
 *   onBack: () => void,
 *   onStatusChanged: () => void,
 * }} props
 */
export default function IssueDetail({ issueId, onBack, onStatusChanged }) {
  const [issue, setIssue] = useState(null);
  const [issueLoading, setIssueLoading] = useState(true);
  const [issueError, setIssueError] = useState(null);

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState(null);

  // Fetch the issue record
  useEffect(() => {
    let cancelled = false;
    setIssueLoading(true);
    setIssueError(null);

    api.issues
      .get(issueId)
      .then((data) => {
        if (!cancelled) {
          setIssue(data);
          setIssueLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setIssueError(err.message);
          setIssueLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [issueId]);

  // Fetch comments (also callable after adding a comment)
  const fetchComments = useCallback(() => {
    let cancelled = false;
    setCommentsLoading(true);
    setCommentsError(null);

    api.comments
      .list(issueId)
      .then((data) => {
        if (!cancelled) {
          setComments(Array.isArray(data) ? data : []);
          setCommentsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCommentsError(err.message);
          setCommentsLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [issueId]);

  useEffect(() => {
    const cancel = fetchComments();
    return cancel;
  }, [fetchComments]);

  // Called by StatusTransition after a successful PATCH
  function handleStatusChanged(updatedIssue) {
    setIssue(updatedIssue);
    onStatusChanged(); // let parent refresh the list + summary
  }

  // Called by AddCommentForm after a successful POST
  function handleCommentAdded() {
    fetchComments();
  }

  if (issueLoading) {
    return (
      <div className="issue-detail">
        <div className="loading" aria-live="polite">Loading issue…</div>
      </div>
    );
  }

  if (issueError) {
    return (
      <div className="issue-detail">
        <button className="btn btn-ghost" onClick={onBack}>
          ← Back to Issues
        </button>
        <ErrorMessage message={issueError} />
      </div>
    );
  }

  if (!issue) return null;

  return (
    <article className="issue-detail" aria-label={`Issue: ${issue.title}`}>
      <nav className="issue-detail-nav" aria-label="Breadcrumb">
        <button className="btn btn-ghost" onClick={onBack}>
          ← Back to Issues
        </button>
      </nav>

      <header className="issue-detail-header">
        <h2 className="issue-detail-title">{issue.title}</h2>
        <StatusBadge status={issue.status} />
      </header>

      <dl className="issue-detail-meta">
        <div className="issue-detail-meta-item">
          <dt>ID</dt>
          <dd>
            <code>{issue.id}</code>
          </dd>
        </div>
        <div className="issue-detail-meta-item">
          <dt>Created</dt>
          <dd>{new Date(issue.createdAt).toLocaleString()}</dd>
        </div>
        <div className="issue-detail-meta-item">
          <dt>Updated</dt>
          <dd>{new Date(issue.updatedAt).toLocaleString()}</dd>
        </div>
      </dl>

      {issue.description && (
        <section className="issue-description" aria-label="Description">
          <h3>Description</h3>
          <p>{issue.description}</p>
        </section>
      )}

      <section className="issue-actions" aria-label="Status actions">
        <h3>Status</h3>
        <StatusTransition
          issue={issue}
          onStatusChanged={handleStatusChanged}
        />
      </section>

      <section className="comments-section" aria-label="Comments">
        <h3>
          Comments{' '}
          {!commentsLoading && !commentsError && (
            <span className="comments-count">({comments.length})</span>
          )}
        </h3>

        {commentsLoading && (
          <div className="loading loading--small" aria-live="polite">
            Loading comments…
          </div>
        )}

        {commentsError && <ErrorMessage message={commentsError} />}

        {!commentsLoading && !commentsError && comments.length === 0 && (
          <div className="empty-state empty-state--small">
            No comments yet.
          </div>
        )}

        {!commentsLoading && !commentsError && comments.length > 0 && (
          <ul className="comments-list" aria-label="Comment thread">
            {comments.map((comment) => (
              <li key={comment.id} className="comment-item">
                <div className="comment-body">{comment.body}</div>
                <div className="comment-meta">
                  <time dateTime={comment.createdAt}>
                    {new Date(comment.createdAt).toLocaleString()}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}

        <AddCommentForm issueId={issueId} onAdded={handleCommentAdded} />
      </section>
    </article>
  );
}
