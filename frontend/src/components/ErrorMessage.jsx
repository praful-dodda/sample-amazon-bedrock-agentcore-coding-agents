/**
 * ErrorMessage — renders the backend's error string in a visible alert.
 * Surfaces errors from API 400/404/409 responses (the { error } field).
 */
export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="error-message" role="alert" aria-live="assertive">
      <span className="error-icon" aria-hidden="true">⚠</span>
      {message}
    </div>
  );
}
