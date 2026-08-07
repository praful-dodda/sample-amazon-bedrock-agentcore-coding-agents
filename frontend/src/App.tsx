import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { IssueListPage } from './pages/IssueListPage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { getBaseUrl } from './api/client';
import './styles/globals.css';

/**
 * Persistent application header.
 * Shows the resolved API endpoint so users can always see which backend
 * the page is talking to – and update it via ?endpoint= if needed.
 */
function AppHeader() {
  const [endpoint] = useState<string>(() => getBaseUrl());

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__logo" aria-label="Issue Tracker home">
          <svg
            className="app-header__logo-icon"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="10" cy="10" r="3" fill="currentColor" />
          </svg>
          Issue Tracker
        </Link>
        <div
          className="app-header__endpoint"
          title={`API calls go to: ${endpoint}\n\nTo change, add ?endpoint=https://your-api to the URL.`}
        >
          <span className="app-header__endpoint-label">API</span>
          <code className="app-header__endpoint-value">{endpoint}</code>
        </div>
      </div>
    </header>
  );
}

/**
 * Root application component.
 *
 * Uses BrowserRouter so URLs are clean (no # prefix).
 * URLs look like: / and /issues/:id
 *
 * The backend must serve index.html for all non-API paths (standard SPA
 * catch-all pattern) so that direct navigation and page refresh work.
 *
 * The ?endpoint= query parameter is read by getBaseUrl() via
 * window.location.search, which works correctly with BrowserRouter.
 */
export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <AppHeader />
        <main className="app-main">
          <div className="container">
            <Routes>
              <Route path="/" element={<IssueListPage />} />
              <Route path="/issues/:id" element={<IssueDetailPage />} />
            </Routes>
          </div>
        </main>
        <footer className="app-footer">
          <p className="app-footer__hint">
            Override the backend URL with{' '}
            <code>?endpoint=http://your-server</code> in the address bar.
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
