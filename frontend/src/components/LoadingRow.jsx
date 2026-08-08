/**
 * LoadingRow — a centred spinner with optional label.
 */
export function LoadingRow({ label = 'Loading…' }) {
  return (
    <div className="loading-row" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
