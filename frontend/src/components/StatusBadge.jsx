/**
 * StatusBadge — displays an issue's status as a colour-coded pill.
 */
const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span
      className={`status-badge status-badge--${status}`}
      aria-label={`Status: ${label}`}
    >
      {label}
    </span>
  );
}
