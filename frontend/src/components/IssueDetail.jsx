import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getIssue, listComments } from '../api/client.js';
import { StatusBadge } from './StatusBadge.jsx';
import { StatusAdvance } from './StatusAdvance.jsx';
import { AddComment } from './AddComment.jsx';
import { LoadingRow } from './LoadingRow.jsx';
import { ErrorBanner } from './ErrorBanner.jsx';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * IssueDetail — page-level component.
 * Calls GET /api/v1/issues/:id and GET /api/v1/issues/:id/comments.
 * Embeds StatusAdvance (PATCH) and AddComment (POST /comments).
 */
export function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [issueLoading, setIssueLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [issueError, setIssueError] = useState(null);
  const [commentsError, setCommentsError] = useState(null);

  const loadIssue = useCallback(async () => {
    setIssueLoading(true);
    setIssueError(null);
    try {
      const data = await getIssue(id);
      setIssue(data);
    } catch (err) {
      setIssueError(err);
    } finally {
      setIssueLoading(false);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    setCommentsLoading(true);
    setCommentsError(null);
    try {
      const data = await listComments(id);
      setComments(data.items ?? []);
    } catch (err) {
      setCommentsError(err);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  // Load issue and comments in parallel
  useEffect(() => {
    loadIssue();
    loadComments();
  }, [loadIssue, loadComments]);

  function handleAdvanced(updatedIssue) {
    setIssue(updatedIssue);
  }

  function handleCommentAdded(comment) {
    setComments(prev => [...prev, comment]);
  }

  if (issueLoading) {
    return <LoadingRow label="Loading issue…" />;
  }

  if (issueError) {
    return (
      <div className="stack">
        <ErrorBanner error={issueError} />
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => navigate('/')}
        >
          ← Back to issues
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Back navigation */}
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => navigate('/')}
          aria-label="Back to issue list"
        >
          ← Back to Issues
        </button>
      </div>

      <div className="detail-layout">
        {/* ── Main column ── */}
        <div className="stack stack--lg">
          {/* Issue header */}
          <div>
            <div className="detail-header">
              <h1 className="detail-title">{issue.title}</h1>
              <StatusBadge status={issue.status} />
            </div>

            {issue.description ? (
              <p className="detail-description prose">{issue.description}</p>
            ) : (
              <p className="detail-description" style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                No description provided.
              </p>
            )}
          </div>

          <hr className="divider" aria-hidden="true" />

          {/* Comments section */}
          <section aria-label="Comments">
            <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
              Comments {comments.length > 0 && `(${comments.length})`}
            </h2>

            {commentsLoading && <LoadingRow label="Loading comments…" />}

            {!commentsLoading && commentsError && (
              <ErrorBanner error={commentsError} />
            )}

            {!commentsLoading && !commentsError && (
              <>
                {comments.length === 0 ? (
                  <div className="empty-state" style={{ paddingTop: 'var(--space-4)', paddingBottom: 'var(--space-4)' }}>
                    No comments yet.
                  </div>
                ) : (
                  <div className="comment-thread" aria-live="polite">
                    {comments.map(comment => (
                      <article key={comment.id} className="comment" aria-label="Comment">
                        <div className="comment__meta">
                          {formatDate(comment.createdAt)}
                        </div>
                        <div className="comment__body">{comment.body}</div>
                      </article>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 'var(--space-6)' }}>
                  <AddComment issueId={id} onAdded={handleCommentAdded} />
                </div>
              </>
            )}
          </section>
        </div>

        {/* ── Sidebar ── */}
        <aside aria-label="Issue details">
          <div className="card">
            <div className="card__header">
              <h2 className="card__title">Details</h2>
            </div>
            <div className="card__body">
              <div className="stack">
                {/* Status advance */}
                <div>
                  <div
                    style={{
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                      color: 'var(--color-text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    Status
                  </div>
                  <StatusAdvance issue={issue} onAdvanced={handleAdvanced} />
                </div>

                <hr className="divider" style={{ margin: '0' }} aria-hidden="true" />

                {/* Metadata */}
                <div className="detail-meta">
                  <div className="detail-meta__row">
                    <span className="detail-meta__label">ID</span>
                    <code className="detail-meta__value" title={issue.id}>
                      {issue.id.slice(0, 8)}…
                    </code>
                  </div>
                  <div className="detail-meta__row">
                    <span className="detail-meta__label">Created</span>
                    <span className="detail-meta__value">{formatDate(issue.createdAt)}</span>
                  </div>
                  <div className="detail-meta__row">
                    <span className="detail-meta__label">Updated</span>
                    <span className="detail-meta__value">{formatDate(issue.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
