import { getApiBase } from '../api/client.js';

/**
 * ApiConfig — displays the resolved API base URL.
 * Gives users visibility into which endpoint is being called.
 */
export function ApiConfig() {
  const base = getApiBase();
  return (
    <div className="api-config">
      <span className="api-config__label">API:</span>
      <code className="api-config__url">{base}/api/v1</code>
    </div>
  );
}
