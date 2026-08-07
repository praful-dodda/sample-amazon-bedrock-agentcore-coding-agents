# Issue Tracker Backend

Express.js + SQLite backend for the issue tracker.

## Start

```bash
npm install
npm start
```

The server listens on `PORT` (default 3000) and persists data to `DATA_DIR` (default `./data`).

## Frontend Build Output Directory

The backend serves static files from the `public/` directory (relative to project root). Override with `STATIC_DIR` env var.

**Frontend builders:** set your build output to `./public/` so the backend serves it at `/`.

## Environment Variables

| Variable    | Default   | Description                              |
|-------------|-----------|------------------------------------------|
| `PORT`      | `3000`    | Port the server listens on               |
| `DATA_DIR`  | `./data`  | Directory for the SQLite database file   |
| `STATIC_DIR`| `./public`| Directory for frontend static assets     |

## API

All endpoints under `/api/v1`. See `.workshop/integration-brief.md` for the full contract.

### Issues

- `POST /api/v1/issues` — create issue `{ title, description }`
- `GET /api/v1/issues` — list issues (optional `?status=open|in_progress|done`)
- `GET /api/v1/issues/:id` — get single issue
- `PATCH /api/v1/issues/:id/status` — transition status `{ status }`

### Comments

- `POST /api/v1/issues/:id/comments` — add comment `{ body }`
- `GET /api/v1/issues/:id/comments` — list comments

### Error Responses

All errors return `{ error: string }` with appropriate HTTP status codes (400, 404, 422).
