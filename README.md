# FairwayIQ

**Golf intelligence platform** — discover, compare, and understand public golf courses through interactive maps and data-rich dashboards.

## Tech Stack

| Layer    | Technology                         |
| -------- | ---------------------------------- |
| Frontend | React · TypeScript · Vite · ShadCN |
| Backend  | Django · Django REST Framework     |
| Database | PostgreSQL 16 · PostGIS 3.4        |
| Infra    | Docker Compose                     |

## Quick Start

```bash
# 1. Clone and enter the repo
git clone <repo-url> && cd fairway-iq

# 2. Copy environment variables
cp .env.example .env

# 3. Start all services
docker compose up

# 4. Open in browser
#    Frontend → http://localhost:5173
#    Backend  → http://localhost:8000
```

## Project Structure

```
fairway-iq/
├── frontend/          # React + TypeScript + Vite + ShadCN
├── backend/           # Django + Python
├── specs/             # Project specifications & phase docs
├── docker-compose.yml # Multi-service orchestration
├── .editorconfig      # Editor formatting rules
├── .env.example       # Environment variable template
└── README.md
```

## Development Workflow

1. **Database** — PostgreSQL + PostGIS runs in Docker on port `5432`.
2. **Backend** — Django dev server on port `8000` with hot-reload via volume mount.
3. **Frontend** — Vite dev server on port `5173` with HMR.

Start everything with `docker compose up` or run services individually:

```bash
docker compose up db        # Database only
docker compose up backend   # Backend + DB
docker compose up frontend  # Frontend + Backend + DB
```

## Specs & Documentation

Detailed project specifications live in the [`specs/`](./specs/) directory:

- [Overview](./specs/001-initial-creation/overview.md)
- [Phase 1 — Monorepo Setup](./specs/001-initial-creation/phase-1-monorepo-setup.md)
- [Phase 2 — Frontend Foundation](./specs/001-initial-creation/phase-2-frontend-foundation.md)
- [Phase 3 — Backend Foundation](./specs/001-initial-creation/phase-3-backend-foundation.md)
- [Phase 4 — Database Setup](./specs/001-initial-creation/phase-4-database-setup.md)
- [Phase 5 — Dev Environment](./specs/001-initial-creation/phase-5-dev-environment.md)
- [Phase 6 — CI/CD](./specs/001-initial-creation/phase-6-ci-cd.md)
