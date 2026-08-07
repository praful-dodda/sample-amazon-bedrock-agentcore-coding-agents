import type { IssueStatus } from '../types';
import { STATUS_LABELS } from '../types';

interface StatusBadgeProps {
  status: IssueStatus;
}

/**
 * Pill badge that visually encodes an issue status using both color and text
 * so color is never the sole signal (WCAG AA).
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-badge--${status.replace(/_/g, '-')}`}
      aria-label={`Status: ${STATUS_LABELS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
