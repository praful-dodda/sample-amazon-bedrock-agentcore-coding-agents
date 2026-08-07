import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Issue, Comment } from '../types';
import { issuesApi } from '../api/issues';
import { ApiError } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { StatusTransition } from '../components/StatusTransition';
import { CommentList } from '../components/CommentList';
import { AddCommentForm } from '../components/AddCommentForm';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Issue detail view.
 *
 * Loads the issue and its comments in parallel.
 * - Shows the issue's description, status badge, and the status-transition control.
 * - Shows the comment list and add-comment form.
 * - All three async states (loading / error / empty) are distinct in both sections.
 */
export function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [issueLoading, setIssueLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  const loadIssue = useCallback(async () => {
    if (!id) return;
    setIssueLoading(true);
    setIssueError(null);
    try {
      const data = await issuesApi.get(id);
      setIssue(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setIssueError(err.serverMessage);
      } else {
        setIssueError('Failed to load issue.');
      }
    } finally {
      setIssueLoading(false);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    if (!id) return;
    setCommentsLoading(true);
    setCommentsError(null);
    try {
      const data = await issuesApi.listComments(id);
      setComments(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setCommentsError(err.serverMessage);
      } else {
        setCommentsError('Failed to load comments.');
      }
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  // Load issue and comments in parallel
  useEffect(() => {
    loadIssue();
    loadComments();
  }, [loadIssue, loadComments]);

  /**
   * Called when a new comment is successfully added.
   * Clears any prior error state and reloads comments from the server to
   * ensure the list is fully consistent with the backend.
   */
  const handleCommentAdded = useCallback(async (_comment: Comment) => {
    // Clear any previous error so the CommentList becomes visible
    setCommentsError(null);
    // Reload from server to get the authoritative list
    await loadComments();
  }, [loadComments]);

  // ── Loading state ────────────────────────────────────────────────────────────
  if (issueLoading) {
    return (
      <div className="page">
        <nav className="page__breadcrumb">
          <Link to="/" className="back-link">← Back to Issues</Link>
        </nav>
        <div className="loading-state" aria-live="polite" aria-busy="true">
          <span className="spinner" aria-hidden="true" />
          <span>Loading issue…</span>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (issueError || !issue) {
    return (
      <div className="page">
        <nav className="page__breadcrumb">
          <Link to="/" className="back-link">← Back to Issues</Link>
        </nav>
        <div className="error-state" role="alert">
          <strong>Could not load issue:</strong>{' '}
          {issueError ?? 'Issue not found.'}
        </div>
      </div>
    );
  }

  // ── Loaded ───────────────────────────────────────────────────────────────────
  return (
    <div className="page">
      <nav className="page__breadcrumb">
        <Link to="/" className="back-link">← Back to Issues</Link>
      </nav>

      <div className="issue-detail">
        {/* Header */}
        <div className="issue-detail__header">
          <div className="issue-detail__title-row">
            <h1 className="issue-detail__title">{issue.title}</h1>
            <StatusBadge status={issue.status} />
          </div>
          <div className="issue-detail__meta">
            <code className="issue-card__id" title="Issue ID">#{issue.id.slice(0, 8)}</code>
            <span>
              <time dateTime={issue.createdAt}>Created {formatDate(issue.createdAt)}</time>
            </span>
            {issue.updatedAt !== issue.createdAt && (
              <span>
                <time dateTime={issue.updatedAt}>Updated {formatDate(issue.updatedAt)}</time>
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {issue.description && (
          <section className="issue-detail__section" aria-labelledby="description-heading">
            <h2 id="description-heading" className="section-heading">Description</h2>
            <p className="issue-detail__description">{issue.description}</p>
          </section>
        )}

        {/* Status transition */}
        <section className="issue-detail__section" aria-labelledby="status-heading">
          <h2 id="status-heading" className="section-heading">Status</h2>
          <p className="issue-detail__current-status">
            Current: <StatusBadge status={issue.status} />
          </p>
          <StatusTransition issue={issue} onUpdated={setIssue} />
        </section>

        {/* Comments */}
        <section className="issue-detail__section" aria-labelledby="comments-heading">
          <h2 id="comments-heading" className="section-heading">
            Comments
            {!commentsLoading && !commentsError && (
              <span className="section-heading__count">{comments.length}</span>
            )}
          </h2>

          {commentsLoading && (
            <div className="loading-state" aria-live="polite">
              <span className="spinner" aria-hidden="true" />
              <span>Loading comments…</span>
            </div>
          )}

          {!commentsLoading && commentsError && (
            <div className="error-state" role="alert">
              <strong>Could not load comments:</strong> {commentsError}
            </div>
          )}

          {!commentsLoading && !commentsError && (
            <CommentList comments={comments} />
          )}

          <AddCommentForm
            issueId={issue.id}
            onAdded={handleCommentAdded}
          />
        </section>
      </div>
    </div>
  );
}
