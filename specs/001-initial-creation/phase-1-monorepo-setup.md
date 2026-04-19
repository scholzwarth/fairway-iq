# Phase 1 — Monorepo Setup

> **Spec:** 001-initial-creation / Phase 1
> **Status:** Draft
> **Depends on:** Nothing (this is the starting point)

## Goal

Establish the root monorepo structure, shared configuration files, and the Docker Compose foundation that all subsequent phases build on.

---

## Monorepo Approach

FairwayIQ uses a **simple folder-based monorepo**: the frontend and backend live in sibling directories under one Git repository. There is no workspace orchestration tool (Nx, Turborepo, Lerna).

### Why Not Nx / Turborepo?

- The project has exactly **two deployable units** — a React frontend and a Django backend
- They share **zero code** at the package level (different languages)
- Build caching and task orchestration add configuration overhead that isn't justified for two projects
- Docker Compose already handles multi-service orchestration for development
- If the project later needs shared TypeScript packages, multiple frontends, or complex build graphs, we can adopt workspace tooling at that point

### What We Get from a Monorepo

- **Single repo, single PR** for cross-cutting changes (e.g., API contract changes that touch both frontend and backend)
- **Unified CI/CD** — one GitHub Actions workflow can lint/test/build everything
- **Shared documentation** — specs, ADRs, and docs live alongside code
- **Simpler onboarding** — one `git clone`, one `docker compose up`

---

## Root Directory Structure

```
fairway-iq/
├── frontend/              # React + TypeScript + Vite (Phase 2)
├── backend/               # Django + DRF (Phase 3)
├── specs/                 # Specification documents
│   └── 001-initial-creation/
│       ├── overview.md
│       ├── phase-1-monorepo-setup.md
│       ├── phase-2-frontend-foundation.md
│       ├── phase-3-backend-foundation.md
│       ├── phase-4-database-setup.md
│       ├── phase-5-dev-environment.md
│       └── phase-6-ci-cd.md
├── .github/
│   └── workflows/         # GitHub Actions CI/CD (Phase 6)
├── docker-compose.yml     # Dev environment orchestration (Phase 5)
├── .editorconfig          # Editor formatting rules
├── .gitignore             # Shared + project-specific ignore rules
├── .env.example           # Template for environment variables
└── README.md              # Project overview and quickstart
```

---

## Shared Configuration Files

### `.editorconfig`

Ensures consistent formatting across editors (VS Code, JetBrains, vim, etc.) regardless of individual settings.

```ini
root = true

[*]
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
charset = utf-8

[*.{js,jsx,ts,tsx,json,css,md,yml,yaml}]
indent_style = space
indent_size = 2

[*.py]
indent_style = space
indent_size = 4

[Makefile]
indent_style = tab
```

Key decisions:

- **LF line endings everywhere** — prevents cross-platform issues. Windows users should configure Git with `core.autocrlf = input`.
- **2-space indent for frontend** — standard in the JS/TS ecosystem
- **4-space indent for Python** — PEP 8 standard

### `.gitignore`

A combined ignore file covering the full monorepo:

```gitignore
# === Dependencies ===
node_modules/
__pycache__/
*.pyc

# === Build output ===
frontend/dist/
*.egg-info/

# === Environment ===
.env
.env.local
.env.*.local

# === IDE ===
.vscode/
!.vscode/extensions.json
!.vscode/settings.json
.idea/
*.swp
*.swo

# === OS ===
.DS_Store
Thumbs.db

# === Python ===
*.egg
*.egg-info/
dist/
build/
.pytest_cache/
.mypy_cache/
.ruff_cache/
htmlcov/
.coverage

# === Docker ===
# Don't ignore docker-compose.yml or Dockerfiles

# === Database ===
*.sql
!backend/scripts/*.sql
pgdata/
```

### `README.md`

The root README serves as the project entry point:

```markdown
# FairwayIQ 🏌️

Golf intelligence platform — discover, compare, and understand public golf courses.

## Quick Start

1. Clone the repo
2. Copy `.env.example` to `.env`
3. Run `docker compose up`
4. Frontend: http://localhost:5173
5. Backend API: http://localhost:8000/api/

## Project Structure

- `frontend/` — React + TypeScript + Vite
- `backend/` — Django + DRF
- `specs/` — Architecture documentation

## Development

See [specs/001-initial-creation/overview.md](specs/001-initial-creation/overview.md)
for detailed architecture documentation.
```

### `.env.example`

Template for required environment variables. Developers copy this to `.env`:

```bash
# Database
POSTGRES_DB=fairwayiq
POSTGRES_USER=fairwayiq
POSTGRES_PASSWORD=fairwayiq_dev_password
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Django
DJANGO_SECRET_KEY=change-me-in-production
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# Frontend
VITE_API_URL=http://localhost:8000/api
```

---

## Docker Compose Configuration

The `docker-compose.yml` defines three services. Full details in [Phase 5](./phase-5-dev-environment.md), but the skeleton is established here:

```yaml
services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app
      - frontend_node_modules:/app/node_modules
    environment:
      - VITE_API_URL=http://localhost:8000/api
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
    env_file:
      - .env
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgis/postgis:16-3.4
    ports:
      - "5432:5432"
    env_file:
      - .env
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $POSTGRES_USER -d $POSTGRES_DB"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
  frontend_node_modules:
```

Key decisions:

- **Named volume for `node_modules`** — prevents the host `node_modules` from conflicting with the container's (different OS, different native binaries)
- **Named volume for `pgdata`** — persists database data across container restarts
- **Health check on `db`** — ensures Django doesn't try to connect before PostgreSQL is ready
- **`env_file`** — loads `.env` into the container environment

---

## Implementation Checklist

- [ ] Initialize Git repository (if not already)
- [ ] Create root directory structure (`frontend/`, `backend/`, `specs/`)
- [ ] Create `.editorconfig`
- [ ] Create `.gitignore`
- [ ] Create `.env.example`
- [ ] Create root `README.md`
- [ ] Create `docker-compose.yml` skeleton
- [ ] Verify `docker compose config` validates the compose file
- [ ] Create initial commit
