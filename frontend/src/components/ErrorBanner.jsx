/**
 * ErrorBanner — shows a backend error or generic message.
 *
 * Props:
 *   error: ApiError | Error | string | null
 *   className?: string
 */
export function ErrorBanner({ error, className = '' }) {
  if (!error) return null;

  const message = typeof error === 'string'
    ? error
    : error?.message ?? 'An unexpected error occurred.';

  return (
    <div
      role="alert"
      className={`error-banner ${className}`}
      aria-live="polite"
    >
      <span aria-hidden="true">⚠</span>
      <span>{message}</span>
    </div>
  );
}
