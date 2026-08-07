# Issue Tracker Frontend

React + Vite frontend for the issue tracker. Produces static assets that the backend serves.

## Quick Start

### Install dependencies

```bash
cd frontend
npm install
```

### Produce the dist build

```bash
cd frontend
npm run build
```

The build outputs static assets into `dist/` at the **repository root** (`../dist` relative to
the `frontend/` directory). The backend reads this path from the `FRONTEND_DIST` environment
variable (defaulting to `./dist`), so no extra configuration is needed.

### Development server (hot reload)

```bash
cd frontend
npm run dev
```

By default, Vite serves on `http://localhost:5173` with HMR. API calls are resolved to
`window.location.origin` (the page's own origin), so start the backend on a different port and
pass `?endpoint=http://localhost:3000` in the browser, or proxy `/api` via Vite if you prefer.

### Full-stack (backend + built frontend)

```bash
# 1. Build the frontend
cd frontend && npm run build && cd ..

# 2. Start the backend (serves both API and static assets on PORT 3000)
npm start
```

Open `http://localhost:3000`.

## Runtime API base URL

The frontend resolves the API base URL at runtime in priority order:

1. `?endpoint=<url>` — query parameter in the page URL
2. `window.__API_BASE__` — value injected by the host page at deploy time
3. `window.location.origin` — same-origin default; no configuration needed

The resolved address is shown in the page header.

## Project layout

```
frontend/
  package.json          dependency manifest
  vite.config.js        build config (output → ../dist)
  index.html            HTML shell
  src/
    main.jsx            React entry point
    App.jsx             Root component + routing
    api/
      client.js         Typed API client, runtime base URL resolution
    components/
      Summary.jsx       Per-status count display (GET /api/v1/summary)
      IssueList.jsx     Filterable issue list  (GET /api/v1/issues?status=)
      IssueDetail.jsx   Single issue + comments (GET /api/v1/issues/:id + comments)
      CreateIssueForm.jsx  Create issue form   (POST /api/v1/issues)
      StatusAdvance.jsx Status advance control (PATCH /api/v1/issues/:id/status)
      AddComment.jsx    Add comment form       (POST /api/v1/issues/:id/comments)
      StatusBadge.jsx   Status pill
      ErrorBanner.jsx   Inline error display
      ApiConfig.jsx     Resolved API URL display
      LoadingRow.jsx    Spinner row
    styles/
      index.css         Design system tokens + component styles
```

## Dependencies

| Package           | Role                        |
|-------------------|-----------------------------|
| `react`           | UI framework                |
| `react-dom`       | DOM renderer                |
| `react-router-dom`| Client-side routing         |
| `vite`            | Build tool + dev server     |
| `@vitejs/plugin-react` | Vite React transform   |
