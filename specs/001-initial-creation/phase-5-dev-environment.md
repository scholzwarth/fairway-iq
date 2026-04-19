# Phase 5 — Development Environment

> **Spec:** 001-initial-creation / Phase 5
> **Status:** Draft
> **Depends on:** Phase 1 (monorepo), Phase 2 (frontend), Phase 3 (backend), Phase 4 (database)

## Goal

Create a fully containerized development environment with Docker Compose where `docker compose up` is the only command needed to start working. All services (frontend, backend, database) run in containers with hot-reload enabled via volume mounts.

---

## Docker Compose Services

### `docker-compose.yml`

```yaml
services:
  # ─── Frontend ───────────────────────────────────────────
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
    command: pnpm dev --host 0.0.0.0

  # ─── Backend ────────────────────────────────────────────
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
    environment:
      - DJANGO_SETTINGS_MODULE=config.settings.development
    depends_on:
      db:
        condition: service_healthy
    command: python manage.py runserver 0.0.0.0:8000

  # ─── Database ───────────────────────────────────────────
  db:
    image: postgis/postgis:16-3.4
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-fairwayiq}
      POSTGRES_USER: ${POSTGRES_USER:-fairwayiq}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-fairwayiq_dev_password}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
  frontend_node_modules:
```

### Service Summary

| Service    | Image/Base             | Port | Purpose                            |
| ---------- | ---------------------- | ---- | ---------------------------------- |
| `frontend` | Node 20 + pnpm         | 5173 | Vite dev server with HMR           |
| `backend`  | Python 3.12 + GDAL     | 8000 | Django dev server with auto-reload |
| `db`       | postgis/postgis:16-3.4 | 5432 | PostgreSQL 16 + PostGIS 3.4        |

---

## Dockerfiles

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:20-slim

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Install dependencies first (layer caching)
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source (overridden by volume mount in dev)
COPY . .

EXPOSE 5173

CMD ["pnpm", "dev", "--host", "0.0.0.0"]
```

**Key decisions:**

- **`node:20-slim`** — Smaller than the full image, has everything needed for frontend dev
- **`corepack enable`** — Uses Node's built-in pnpm management (no separate install step)
- **`--frozen-lockfile`** — Ensures the container uses the exact dependency versions from the lockfile
- **Layer caching** — `package.json` and lockfile are copied before source code so dependency installation is cached unless those files change

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.12-slim

# System dependencies for GeoDjango (GDAL, GEOS, PROJ)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gdal-bin \
    libgdal-dev \
    libgeos-dev \
    libproj-dev \
    && rm -rf /var/lib/apt/lists/*

# Set GDAL library path for Django
ENV GDAL_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu/libgdal.so
ENV GEOS_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu/libgeos_c.so

WORKDIR /app

# Install Python dependencies (layer caching)
COPY requirements/ requirements/
RUN pip install --no-cache-dir -r requirements/development.txt

# Copy source (overridden by volume mount in dev)
COPY . .

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

**Key decisions:**

- **`python:3.12-slim`** — Debian-based slim image; required because GDAL/GEOS packages come from `apt`
- **GDAL/GEOS/PROJ** — Required C libraries for GeoDjango's spatial operations
- **Library path env vars** — Django needs to know where the GDAL/GEOS `.so` files are; these may vary by architecture (the path shown is for x86_64; ARM/Apple Silicon would be different)
- **`--no-cache-dir`** — Keeps the Docker image smaller by not caching pip downloads

### Database (No Custom Dockerfile)

The `postgis/postgis:16-3.4` image is used directly. It includes:

- PostgreSQL 16
- PostGIS 3.4
- Automatic PostGIS extension creation in the default database

No custom initialization scripts are needed for development.

---

## Volume Mounts

### Source Code Mounts (Hot Reload)

```yaml
# Frontend: mount source directory for Vite HMR
volumes:
  - ./frontend:/app

# Backend: mount source directory for Django auto-reload
volumes:
  - ./backend:/app
```

Both Vite and Django's `runserver` detect file changes and reload automatically. No container restart needed during development.

### Named Volume for `node_modules`

```yaml
volumes:
  - ./frontend:/app
  - frontend_node_modules:/app/node_modules # <-- named volume
```

**Why a named volume for `node_modules`?**

Without this, the host's `node_modules/` (installed by the host OS, potentially macOS or Windows) would be mounted into the Linux container, causing:

- **Native binary mismatches** — packages with native addons (e.g., `esbuild`, `sharp`) are platform-specific
- **Performance issues** — `node_modules` on a mounted volume (especially on macOS Docker) is very slow

The named volume keeps `node_modules` inside the container's filesystem while still allowing the rest of `frontend/` to be mounted from the host.

**Trade-off:** After adding a new dependency on the host, you need to run the install inside the container:

```bash
docker compose exec frontend pnpm install
# Or rebuild the container:
docker compose up --build frontend
```

### Named Volume for Database Data

```yaml
volumes:
  - pgdata:/var/lib/postgresql/data
```

Persists database data across `docker compose down` / `docker compose up` cycles. To fully reset the database:

```bash
docker compose down -v  # The -v flag removes named volumes
```

---

## Environment Variables

### `.env` File

The `.env` file at the project root is loaded by Docker Compose and injected into containers via `env_file`:

```bash
# Database
POSTGRES_DB=fairwayiq
POSTGRES_USER=fairwayiq
POSTGRES_PASSWORD=fairwayiq_dev_password
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Django
DJANGO_SECRET_KEY=dev-secret-key-change-in-production
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DJANGO_SETTINGS_MODULE=config.settings.development

# Frontend (Vite requires VITE_ prefix for client-side vars)
VITE_API_URL=http://localhost:8000/api
```

### `.env.example`

A committed template with placeholder values. Developers copy this to `.env`:

```bash
cp .env.example .env
```

### Variable Flow

```
.env file
  ├── docker-compose.yml (${POSTGRES_DB:-default} interpolation)
  ├── env_file → backend container → Django settings (os.environ)
  └── environment → frontend container → Vite (import.meta.env.VITE_*)
```

**Important:** Vite only exposes variables prefixed with `VITE_` to client-side code. Server-only secrets (database passwords, Django secret key) should never have this prefix.

---

## Port Mapping

| Service               | Container Port | Host Port | URL                         |
| --------------------- | -------------- | --------- | --------------------------- |
| Frontend (Vite)       | 5173           | 5173      | http://localhost:5173       |
| Backend (Django)      | 8000           | 8000      | http://localhost:8000       |
| Database (PostgreSQL) | 5432           | 5432      | `psql -h localhost -p 5432` |

All ports are exposed to the host for direct access during development. In production, only the frontend and backend ports would be exposed (and typically behind a reverse proxy).

---

## Common Development Workflows

### Starting the Environment

```bash
# First time setup
cp .env.example .env
docker compose up --build

# Subsequent starts
docker compose up

# Detached mode (background)
docker compose up -d

# View logs
docker compose logs -f
docker compose logs -f backend   # Just one service
```

### Running Commands in Containers

```bash
# Django management commands
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py shell

# Frontend commands
docker compose exec frontend pnpm add <package>
docker compose exec frontend pnpm test

# Database access
docker compose exec db psql -U fairwayiq -d fairwayiq
```

### Rebuilding After Dependency Changes

```bash
# Backend: after changing requirements/*.txt
docker compose up --build backend

# Frontend: after changing package.json
docker compose exec frontend pnpm install
# Or rebuild:
docker compose up --build frontend
```

### Resetting Everything

```bash
# Stop and remove containers + volumes (full reset)
docker compose down -v

# Remove all images too
docker compose down -v --rmi all
```

---

## Troubleshooting

### Backend Can't Connect to Database

The `depends_on` with `service_healthy` condition should prevent this, but if it happens:

```bash
# Check if db is healthy
docker compose ps

# Check db logs
docker compose logs db

# Manually test connection
docker compose exec backend python -c "import django; django.setup(); from django.db import connection; connection.ensure_connection(); print('Connected!')"
```

### GDAL Library Not Found

If Django reports `Could not find the GDAL library`:

```bash
# Check GDAL installation in the container
docker compose exec backend gdal-config --version

# Find the library path
docker compose exec backend find / -name "libgdal*" 2>/dev/null
```

Update the `GDAL_LIBRARY_PATH` environment variable in the Dockerfile if the path differs.

### Frontend `node_modules` Issues

If packages seem stale or native binaries are wrong:

```bash
# Remove the named volume and rebuild
docker compose down
docker volume rm fairway-iq_frontend_node_modules
docker compose up --build frontend
```

### Slow File Watching on macOS/Windows

Docker Desktop's file system mounting can be slow. Mitigations:

- Use Docker Desktop's **VirtioFS** file sharing (Settings → General → File sharing implementation)
- Exclude `node_modules` from the mount (already handled by the named volume)
- For extreme cases, consider using the VS Code Dev Containers extension (runs your editor inside the container)

---

## Implementation Checklist

- [ ] Create `frontend/Dockerfile`
- [ ] Create `backend/Dockerfile`
- [ ] Create `docker-compose.yml` with all three services
- [ ] Create `.env.example` with all required variables
- [ ] Verify `docker compose build` succeeds for all services
- [ ] Verify `docker compose up` starts all services
- [ ] Verify frontend is accessible at http://localhost:5173
- [ ] Verify backend health check at http://localhost:8000/api/health/
- [ ] Verify database connectivity from backend
- [ ] Verify hot-reload works (edit a file, see change without restart)
- [ ] Verify `docker compose down -v` cleanly removes everything
- [ ] Document common workflows in root README
