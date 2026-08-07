# Issue Tracker Backend

Express.js + SQLite backend for the issue tracker.

## Setup

```bash
npm install
```

## Start

```bash
npm start
```

The server stays in the foreground and listens on the port specified by `PORT` (default 3000).

## Environment Variables

| Variable        | Default  | Description                            |
|-----------------|----------|----------------------------------------|
| `PORT`          | `3000`   | Port the server listens on             |
| `DATA_DIR`      | `./data` | Directory for the SQLite database file |
| `FRONTEND_DIST` | `./dist` | Directory for frontend static assets   |

## API

All endpoints under `/api/v1`. See `.workshop/integration-brief.md` for the full contract.

### Issues

- `POST /api/v1/issues` — create issue `{ title, description }` → 201
- `GET /api/v1/issues` — list issues (optional `?status=open|in_progress|done`) → 200 `{ items: Issue[] }`
- `GET /api/v1/issues/:id` — get single issue → 200
- `PATCH /api/v1/issues/:id/status` — transition status `{ status }` → 200

### Comments

- `POST /api/v1/issues/:id/comments` — add comment `{ body }` → 201
- `GET /api/v1/issues/:id/comments` — list comments → 200 `{ items: Comment[] }`

### Summary

- `GET /api/v1/summary` — per-status counts → 200 `{ open, in_progress, done }`

### Error Responses

All errors return `{ error: { code: string, message: string } }` with appropriate HTTP status codes:

- 404 — resource not found
- 405 — method not allowed
- 409 — illegal status transition
- 422 — validation error (empty title, invalid status, empty comment body)
