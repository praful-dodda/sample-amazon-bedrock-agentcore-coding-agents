/**
 * StatusBadge — renders a status pill with appropriate colour.
 *
 * Props:
 *   status: 'open' | 'in_progress' | 'done'
 */
export function StatusBadge({ status }) {
  const label = status === 'in_progress' ? 'In Progress'
    : status === 'done' ? 'Done'
    : 'Open';

  return (
    <span className={`status-badge status-badge--${status}`} aria-label={`Status: ${label}`}>
      {label}
    </span>
  );
}
