import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Summary } from './components/Summary.jsx';
import { IssueList } from './components/IssueList.jsx';
import { CreateIssueForm } from './components/CreateIssueForm.jsx';
import { IssueDetail } from './components/IssueDetail.jsx';
import { ApiConfig } from './components/ApiConfig.jsx';

/**
 * IssueListPage — shows the summary bar, the create-issue form, and the
 * filterable issue list. `refreshKey` is incremented when an issue is created
 * so both the summary and list refresh without a full page reload.
 */
function IssueListPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [formOpen, setFormOpen] = useState(false);

  function handleCreated() {
    setRefreshKey(k => k + 1);
    setFormOpen(false);
  }

  return (
    <div className="stack stack--lg">
      {/* Per-status summary */}
      <section aria-label="Status summary">
        <Summary refreshKey={refreshKey} />
      </section>

      {/* Create issue */}
      <section aria-label="Create issue" className="card">
        <div className="card__header" style={{ justifyContent: 'space-between' }}>
          <h2 className="card__title">Create Issue</h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setFormOpen(o => !o)}
            aria-expanded={formOpen}
            aria-controls="create-issue-panel"
          >
            {formOpen ? 'Close ↑' : 'New Issue ↓'}
          </button>
        </div>
        {formOpen && (
          <div className="card__body" id="create-issue-panel">
            <CreateIssueForm onCreated={handleCreated} />
          </div>
        )}
      </section>

      {/* Issue list */}
      <section aria-label="Issue list" className="card" style={{ overflow: 'hidden' }}>
        <IssueList refreshKey={refreshKey} />
      </section>
    </div>
  );
}

/**
 * App — root component.
 * Uses BrowserRouter (set up in main.jsx).
 */
export function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <h1 className="app-header__title">Issue Tracker</h1>
          <div className="app-header__subtitle">
            <ApiConfig />
          </div>
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<IssueListPage />} />
          <Route path="/issues/:id" element={<IssueDetail />} />
          {/* Catch-all: redirect to home */}
          <Route path="*" element={<IssueListPage />} />
        </Routes>
      </main>
    </div>
  );
}
