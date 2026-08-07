# Issue Tracker Backend

Express.js + SQLite backend for the issue tracker.

## Start

```bash
npm install
npm start
```

The server listens on `PORT` (default 3000) and persists data to `DATA_DIR` (default `./data`).

## Frontend Build Output Directory

The backend serves static assets from `dist/` (repository root) by default.
Override with the `FRONTEND_DIST` environment variable:

```bash
FRONTEND_DIST=./dist npm start        # default — matches shared contract
FRONTEND_DIST=./public npm start      # legacy alias
```

Build the frontend first:
```bash
cd frontend && npm install && npm run build
```

Then start the backend — it serves both the API and the frontend from one process.

## Environment Variables

| Variable        | Default     | Description                                    |
|-----------------|-------------|------------------------------------------------|
| `PORT`          | `3000`      | Port the server listens on                     |
| `DATA_DIR`      | `./data`    | Directory for the SQLite database file         |
| `FRONTEND_DIST` | `./dist`    | Directory for frontend static assets (contract)|
| `STATIC_DIR`    | —           | Legacy alias for `FRONTEND_DIST`               |

## API

All endpoints under `/api/v1`. See `.workshop/integration-brief.md` for the full contract.

### Issues

- `POST /api/v1/issues` — create issue `{ title, description }`; 201 on success, 422 when title is empty
- `GET /api/v1/issues` — list issues (optional `?status=open|in_progress|done`); 422 for unknown status
- `GET /api/v1/issues/:id` — get single issue; 404 when unknown
- `PATCH /api/v1/issues/:id/status` — transition status `{ status }`; 409 for illegal transition, 422 for invalid literal

### Comments

- `POST /api/v1/issues/:id/comments` — add comment `{ body }`; 201 on success, 404 when issue unknown, 422 when body empty
- `GET /api/v1/issues/:id/comments` — list comments; 404 when issue unknown

### Summary

- `GET /api/v1/summary` — per-status counts `{ open, in_progress, done }`

### Error Responses

All errors return `{ error: { code: string, message: string } }` with HTTP status 404, 409, or 422.

### Status Transitions

Legal transitions only: `open → in_progress → done`. Any other move returns 409.
