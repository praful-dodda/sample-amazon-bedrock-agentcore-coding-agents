import type { Comment } from '../types';

interface CommentListProps {
  comments: Comment[];
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Ordered list of comments. Renders an empty-state message when there are none
 * so that "no comments" and "failed to load" are visually distinct.
 */
export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <p className="comment-list__empty" data-testid="comment-list-empty">
        No comments yet. Add the first one below.
      </p>
    );
  }

  return (
    <ol className="comment-list" aria-label="Comments" data-testid="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment" data-testid="comment-item">
          <div className="comment__meta">
            <time className="comment__time" dateTime={comment.createdAt}>
              {formatDateTime(comment.createdAt)}
            </time>
          </div>
          <p className="comment__body" data-testid="comment-body-text">{comment.body}</p>
        </li>
      ))}
    </ol>
  );
}
