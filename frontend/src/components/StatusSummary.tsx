import type { IssueSummary } from '../types';

interface StatusSummaryProps {
  summary: IssueSummary;
}

/**
 * Three-card summary bar showing per-status counts.
 * Data always comes from the `summary` field of GET /api/v1/issues and
 * reflects the full unfiltered dataset, even when a filter is active.
 */
export function StatusSummary({ summary }: StatusSummaryProps) {
  return (
    <div className="status-summary" aria-label="Issue counts by status">
      <div className="status-summary__item status-summary__item--open">
        <span className="status-summary__count" aria-label={`${summary.open} open`}>
          {summary.open}
        </span>
        <span className="status-summary__label">Open</span>
      </div>
      <div className="status-summary__item status-summary__item--in-progress">
        <span
          className="status-summary__count"
          aria-label={`${summary.in_progress} in progress`}
        >
          {summary.in_progress}
        </span>
        <span className="status-summary__label">In Progress</span>
      </div>
      <div className="status-summary__item status-summary__item--done">
        <span className="status-summary__count" aria-label={`${summary.done} done`}>
          {summary.done}
        </span>
        <span className="status-summary__label">Done</span>
      </div>
    </div>
  );
}
