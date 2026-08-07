import { Link } from 'react-router-dom';
import type { Issue } from '../types';
import { StatusBadge } from './StatusBadge';

interface IssueCardProps {
  issue: Issue;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * A single row in the issue list.
 * The title is a link to the issue detail page.
 */
export function IssueCard({ issue }: IssueCardProps) {
  return (
    <article className="issue-card" data-testid="issue-card" data-issue-id={issue.id}>
      <div className="issue-card__header">
        <Link
          to={`/issues/${issue.id}`}
          className="issue-card__title-link"
          data-testid="issue-title-link"
        >
          {issue.title}
        </Link>
        <StatusBadge status={issue.status} />
      </div>
      {issue.description && (
        <p className="issue-card__description">{issue.description}</p>
      )}
      <div className="issue-card__meta">
        <code className="issue-card__id" title="Issue ID">
          #{issue.id.slice(0, 8)}
        </code>
        <span className="issue-card__date">
          <time dateTime={issue.createdAt}>Opened {formatDate(issue.createdAt)}</time>
        </span>
      </div>
    </article>
  );
}
