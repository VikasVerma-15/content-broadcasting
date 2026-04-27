# CBS Backend (Content Broadcasting System)

This backend lets:

- Teacher upload image content (JPG/PNG/GIF)
- Principal approve or reject content
- Students see 1 “live” content (approved + within time + rotation)

## Setup (Docker Postgres)

### 1) Install

```bash
npm install
```

### 2) Start Postgres

```bash
docker compose up -d
```

### 3) Create `.env`

Copy `.env.example` to `.env` and update values:

- `PORT` (default `3000`)
- `DATABASE_URL` (for docker-compose use the value below)
- `JWT_SECRET` (change this)
- `JWT_EXPIRES_IN` (example `1d`)
- `UPLOAD_DIR` (default `uploads`)
- `MAX_UPLOAD_MB` (default `10`)

Docker Postgres `DATABASE_URL`:

```text
DATABASE_URL=postgres://postgres:postgres@localhost:5432/cbs
```

### 4) Create tables

```bash
npm run db:init
```

### 5) Run server

```bash
npm run dev
```

Test: `GET http://localhost:3000/health` → `{ "ok": true }`

## API

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

Login returns a JWT token. Use it as: `Authorization: Bearer <TOKEN>`

### Teacher (JWT + role `teacher`)

- `POST /api/content` (multipart/form-data)
  - Required fields: `title`, `subject`, `start_time`, `end_time`, `rotation_duration_minutes`, `file`
  - Optional: `description`
- `GET /api/content/mine` (view own content + status)

### Principal (JWT + role `principal`)

- `GET /api/principal/content` (all: pending/approved/rejected)
- `GET /api/principal/content/pending`
- `POST /api/principal/content/:id/approve`
- `POST /api/principal/content/:id/reject` with JSON body `{ "reason": "..." }`

### Student (Public Live Content API)

No JWT required.

- `GET /content/live/:teacherId` (optional `?subject=Math`)
- `GET /api/live/:teacherId`

## Upload storage (local)

- Files are saved in the folder `UPLOAD_DIR` (default `uploads/`).
- To open a file: `GET /uploads/<filename>`

## Rotation (simple)

- Each content has `rotation_duration_minutes`.
- Student live API returns 1 item at a time and keeps rotating.
- Only content that is approved and inside `start_time`/`end_time` is shown.

