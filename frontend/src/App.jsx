import { useState, useCallback } from 'react';
import StatusSummary from './components/StatusSummary.jsx';
import IssueList from './components/IssueList.jsx';
import IssueDetail from './components/IssueDetail.jsx';
import CreateIssueForm from './components/CreateIssueForm.jsx';
import { getApiBase } from './api/client.js';
import './styles/globals.css';

/**
 * App — root component.
 *
 * Layout:
 *   ┌─ header (title + resolved API address) ────────────────────────┐
 *   ├─ sidebar (StatusSummary + New Issue btn) ─── main content ──────┤
 *   │                                          │  IssueList           │
 *   │                                          │  OR IssueDetail      │
 *   │                                          │  OR CreateIssueForm  │
 *   └──────────────────────────────────────────┴──────────────────────┘
 *
 * State machine:
 *   view = 'list'   → show IssueList
 *   view = 'create' → show CreateIssueForm
 *   view = 'detail' → show IssueDetail for selectedIssueId
 */
export default function App() {
  const [view, setView] = useState('list'); // 'list' | 'create' | 'detail'
  const [selectedIssueId, setSelectedIssueId] = useState(null);

  // Independent refresh keys so we can re-fetch list and summary independently
  const [listRefreshKey, setListRefreshKey] = useState(0);
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0);

  // Resolved at render time (runtime, not build time)
  const apiBase = getApiBase();

  const bumpList = useCallback(() => setListRefreshKey((k) => k + 1), []);
  const bumpSummary = useCallback(() => setSummaryRefreshKey((k) => k + 1), []);
  const bumpAll = useCallback(() => {
    bumpList();
    bumpSummary();
  }, [bumpList, bumpSummary]);

  const handleSelectIssue = useCallback((id) => {
    setSelectedIssueId(id);
    setView('detail');
  }, []);

  const handleBack = useCallback(() => {
    setSelectedIssueId(null);
    setView('list');
  }, []);

  const handleIssueCreated = useCallback(() => {
    bumpAll();
    setView('list');
  }, [bumpAll]);

  const handleStatusChanged = useCallback(() => {
    // Refresh list + summary when an issue status changes inside the detail view
    bumpAll();
  }, [bumpAll]);

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Issue Tracker</h1>
        <div className="app-api-indicator" title="Backend API address">
          <span className="app-api-label">API</span>
          <code className="app-api-value">{apiBase}</code>
        </div>
      </header>

      <div className="app-body">
        {/* ── Sidebar ── */}
        <aside className="sidebar" aria-label="Sidebar">
          <StatusSummary refreshKey={summaryRefreshKey} />

          {view !== 'create' && (
            <button
              className="btn btn-primary btn-block"
              onClick={() => setView('create')}
              aria-label="Create a new issue"
            >
              + New Issue
            </button>
          )}
        </aside>

        {/* ── Main content area ── */}
        <main className="main-content" id="main-content" tabIndex={-1}>
          {view === 'create' && (
            <CreateIssueForm
              onCreated={handleIssueCreated}
              onCancel={handleBack}
            />
          )}

          {view === 'list' && (
            <IssueList
              refreshKey={listRefreshKey}
              onSelectIssue={handleSelectIssue}
            />
          )}

          {view === 'detail' && selectedIssueId && (
            <IssueDetail
              issueId={selectedIssueId}
              onBack={handleBack}
              onStatusChanged={handleStatusChanged}
            />
          )}
        </main>
      </div>
    </div>
  );
}
