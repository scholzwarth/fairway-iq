# FairwayIQ — Architecture Overview

> **Spec:** 001-initial-creation
> **Status:** Draft
> **Last Updated:** 2026-04-19

## What Is FairwayIQ?

FairwayIQ is a golf intelligence platform that helps users discover, compare, and understand public golf courses through interactive maps and data-rich dashboards. Users can explore courses geographically, view detailed course profiles, compare stats across courses, and make informed decisions about where to play.

---

## Tech Stack Summary

| Layer                    | Technology                     | Version Target       |
| ------------------------ | ------------------------------ | -------------------- |
| Frontend                 | React + TypeScript             | React 18+, TS 5+     |
| Build Tool               | Vite                           | 5+                   |
| UI Components            | ShadCN UI + Tailwind CSS       | Latest               |
| Backend                  | Django + Django REST Framework | Django 5+, DRF 3.15+ |
| Database                 | PostgreSQL + PostGIS           | PG 16+, PostGIS 3.4+ |
| Dev Environment          | Docker Compose                 | v2                   |
| Frontend Package Manager | pnpm                           | 9+                   |
| CI/CD                    | GitHub Actions                 | —                    |

### Why These Choices?

**Vite over Create React App (CRA)**
CRA is effectively unmaintained. Vite provides significantly faster dev server startup (native ESM), faster HMR, and a cleaner configuration model. It's the de facto standard for new React projects.

**pnpm over npm/yarn**
pnpm uses a content-addressable store that deduplicates packages on disk, resulting in faster installs and less disk usage. Its strict dependency resolution prevents phantom dependencies — if a package isn't in your `package.json`, you can't accidentally import it.

**Bulletproof React Architecture**
A well-documented, community-proven pattern for organizing React applications by feature rather than by technical role. It scales well from small to large applications and keeps related code colocated. See [phase-2](./phase-2-frontend-foundation.md) for the full structure.

**Split Django Settings**
A `base.py` / `development.py` / `production.py` pattern replaces the monolithic `settings.py`. This eliminates the common anti-pattern of `if DEBUG:` scattered through settings and makes environment differences explicit and reviewable.

**PostGIS for Spatial Data**
Golf courses have physical locations. PostGIS extends PostgreSQL with geographic object support, enabling spatial queries like "find courses within 25 miles" or "courses in this map viewport" efficiently with spatial indexes. This is far superior to naive lat/lng column queries.

---

## Monorepo Structure

```
fairway-iq/
├── frontend/          # React + TypeScript application
├── backend/           # Django + DRF application
├── specs/             # Architecture & specification documents
├── docker-compose.yml # Development environment orchestration
├── .editorconfig      # Cross-editor formatting consistency
├── .gitignore         # Shared ignore rules
└── README.md          # Project overview and getting started
```

This is a **simple folder-based monorepo** — no Nx, Turborepo, or Lerna. The project has exactly two deployable units (frontend and backend) that share nothing at the code level. A tool like Nx would add complexity without providing meaningful benefit at this scale. If the project grows to need shared packages or multiple frontends, we can adopt workspace tooling then.

---

## Development Workflow

All development runs through **Docker Compose**:

```bash
docker compose up        # Start all services (frontend, backend, db)
docker compose up -d     # Detached mode
docker compose down      # Stop all services
docker compose logs -f   # Tail logs
```

- **Frontend** runs Vite dev server with hot module replacement on port `5173`
- **Backend** runs Django dev server with auto-reload on port `8000`
- **Database** runs PostgreSQL + PostGIS on port `5432`
- Source directories are volume-mounted for live code changes — no rebuild needed during development

### Day-to-Day Commands

| Task                 | Command                                                        |
| -------------------- | -------------------------------------------------------------- |
| Start everything     | `docker compose up`                                            |
| Run frontend tests   | `docker compose exec frontend pnpm test`                       |
| Run backend tests    | `docker compose exec backend pytest`                           |
| Django migrations    | `docker compose exec backend python manage.py migrate`         |
| Create Django app    | `docker compose exec backend python manage.py startapp <name>` |
| Install frontend dep | `docker compose exec frontend pnpm add <package>`              |
| Install backend dep  | Add to `requirements/*.txt`, then rebuild                      |
| Lint frontend        | `docker compose exec frontend pnpm lint`                       |
| Lint backend         | `docker compose exec backend ruff check .`                     |

---

## Key Conventions

### Naming

| Context                     | Convention                    | Example               |
| --------------------------- | ----------------------------- | --------------------- |
| React components            | PascalCase                    | `CourseCard.tsx`      |
| React hooks                 | camelCase, `use` prefix       | `useCourseSearch.ts`  |
| TypeScript types/interfaces | PascalCase                    | `CourseDetails`       |
| Utility files               | camelCase                     | `formatDistance.ts`   |
| Django apps                 | snake_case                    | `golf_courses`        |
| Django models               | PascalCase (singular)         | `Course`, `Hole`      |
| Django URLs                 | kebab-case                    | `/api/golf-courses/`  |
| Database tables             | snake_case (auto from Django) | `golf_courses_course` |
| CSS classes                 | Tailwind utility classes      | —                     |
| Environment variables       | UPPER_SNAKE_CASE              | `DATABASE_URL`        |

### File Organization

- **Frontend:** Feature-based. Each feature in `src/features/<name>/` contains its own `components/`, `api/`, `hooks/`, and `types/`. Shared components live in `src/components/`.
- **Backend:** App-based. Each Django app contains its own models, serializers, views, and URLs. Shared utilities go in the `core` app.

### Testing Strategy

| Layer           | Tool                           | What to Test                           |
| --------------- | ------------------------------ | -------------------------------------- |
| Frontend unit   | Vitest + React Testing Library | Component behavior, hooks, utilities   |
| Frontend E2E    | (Future: Playwright)           | Critical user journeys                 |
| Backend unit    | pytest + pytest-django         | Models, serializers, utility functions |
| Backend API     | pytest + DRF test client       | API endpoints, permissions, responses  |
| Backend spatial | pytest + PostGIS               | Geographic queries and spatial logic   |

Tests live alongside the code they test:

- Frontend: `ComponentName.test.tsx` next to `ComponentName.tsx`
- Backend: `tests/` directory within each Django app

---

## Phase Breakdown

| Phase | Scope                                               | Doc                                                                |
| ----- | --------------------------------------------------- | ------------------------------------------------------------------ |
| 1     | Monorepo setup, root config, Docker Compose         | [phase-1-monorepo-setup.md](./phase-1-monorepo-setup.md)           |
| 2     | Frontend foundation (Vite, React, ShadCN, Tailwind) | [phase-2-frontend-foundation.md](./phase-2-frontend-foundation.md) |
| 3     | Backend foundation (Django, DRF, auth)              | [phase-3-backend-foundation.md](./phase-3-backend-foundation.md)   |
| 4     | Database setup (PostgreSQL, PostGIS)                | [phase-4-database-setup.md](./phase-4-database-setup.md)           |
| 5     | Dev environment (Docker, volumes, env vars)         | [phase-5-dev-environment.md](./phase-5-dev-environment.md)         |
| 6     | CI/CD and code quality                              | [phase-6-ci-cd.md](./phase-6-ci-cd.md)                             |

Phases are designed to be implemented sequentially — each builds on the previous.
