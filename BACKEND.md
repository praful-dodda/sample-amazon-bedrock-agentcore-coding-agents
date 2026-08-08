# Issue Tracker Backend

Express.js + SQLite backend for the issue tracker.

## Start

```bash
npm install
npm start
```

The server listens on `PORT` (default 8000) and persists data to `DATA_DIR` (default `./data`).

## Frontend Build Output Directory

The backend serves static files from the `public/` directory (relative to project root). Override with `STATIC_DIR` env var.

**Frontend builders:** set your build output to `./public/` so the backend serves it at `/`.

## Environment Variables

| Variable    | Default   | Description                              |
|-------------|-----------|------------------------------------------|
| `PORT`      | `8000`    | Port the server listens on               |
| `DATA_DIR`  | `./data`  | Directory for the SQLite database file   |
| `STATIC_DIR`| `./public`| Directory for frontend static assets     |

## API

All endpoints under `/api`. See `.workshop/integration-brief.md` for the full contract.

### Issues

- `POST /api/issues` — create issue `{ title, description }`
- `GET /api/issues` — list issues (optional `?status=open|in_progress|done`)
- `GET /api/issues/summary` — per-status count summary
- `GET /api/issues/:id` — get single issue
- `PATCH /api/issues/:id/status` — transition status `{ status }`

### Comments

- `POST /api/issues/:id/comments` — add comment `{ body }`
- `GET /api/issues/:id/comments` — list comments

### Summary

- `GET /api/issues/summary` — returns `{ open: number, in_progress: number, done: number }`

### Error Responses

All errors return `{ error: string }` with appropriate HTTP status codes:
- `400` — invalid input (empty title, unknown status, empty comment body)
- `404` — resource not found
- `409` — illegal status transition
