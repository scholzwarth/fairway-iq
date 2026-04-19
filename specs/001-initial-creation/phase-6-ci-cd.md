# Phase 6 — CI/CD and Code Quality

> **Spec:** 001-initial-creation / Phase 6
> **Status:** Draft
> **Depends on:** Phases 2–5 (frontend, backend, database, Docker setup)

## Goal

Establish automated code quality checks and CI/CD pipelines using GitHub Actions. Every pull request should be validated for linting, type safety, and test correctness before merge. Set up pre-commit hooks for fast local feedback.

---

## GitHub Actions Workflow Structure

```
.github/
└── workflows/
    ├── ci.yml              # Main CI pipeline (runs on every PR and push to main)
    └── (future)
        ├── deploy.yml      # Deployment pipeline
        └── codeql.yml      # Security scanning
```

### Main CI Pipeline

A single workflow file with parallel jobs for frontend and backend:

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  # ─── Frontend ─────────────────────────────────────────
  frontend-lint:
    name: "Frontend: Lint & Type Check"
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
          cache-dependency-path: frontend/pnpm-lock.yaml

      - run: pnpm install --frozen-lockfile

      - name: ESLint
        run: pnpm lint

      - name: TypeScript
        run: pnpm tsc --noEmit

      - name: Prettier
        run: pnpm format:check

  frontend-test:
    name: "Frontend: Tests"
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
          cache-dependency-path: frontend/pnpm-lock.yaml

      - run: pnpm install --frozen-lockfile

      - name: Vitest
        run: pnpm test:ci

  frontend-build:
    name: "Frontend: Build"
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
          cache-dependency-path: frontend/pnpm-lock.yaml

      - run: pnpm install --frozen-lockfile

      - name: Build
        run: pnpm build

  # ─── Backend ──────────────────────────────────────────
  backend-lint:
    name: "Backend: Lint & Type Check"
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
          cache-dependency-path: backend/requirements/development.txt

      - run: pip install -r requirements/development.txt

      - name: Ruff (lint)
        run: ruff check .

      - name: Ruff (format check)
        run: ruff format --check .

      - name: mypy
        run: mypy .

  backend-test:
    name: "Backend: Tests"
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    services:
      postgres:
        image: postgis/postgis:16-3.4
        env:
          POSTGRES_DB: fairwayiq_test
          POSTGRES_USER: fairwayiq
          POSTGRES_PASSWORD: testpassword
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U fairwayiq -d fairwayiq_test"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 5
    env:
      POSTGRES_DB: fairwayiq_test
      POSTGRES_USER: fairwayiq
      POSTGRES_PASSWORD: testpassword
      POSTGRES_HOST: localhost
      POSTGRES_PORT: 5432
      DJANGO_SETTINGS_MODULE: config.settings.development
      DJANGO_SECRET_KEY: ci-test-secret-key
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
          cache-dependency-path: backend/requirements/development.txt

      - name: Install system dependencies (GDAL/GEOS)
        run: |
          sudo apt-get update
          sudo apt-get install -y gdal-bin libgdal-dev libgeos-dev libproj-dev

      - run: pip install -r requirements/development.txt

      - name: Run migrations
        run: python manage.py migrate --no-input

      - name: pytest
        run: pytest --cov --cov-report=xml

      - name: Upload coverage (optional)
        uses: codecov/codecov-action@v4
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        with:
          file: backend/coverage.xml
        continue-on-error: true
```

### Key Decisions

**Parallel jobs.** Frontend lint, test, and build run independently. Backend lint and test run independently. This minimizes total CI time.

**`concurrency` with `cancel-in-progress`.** If you push again while CI is running on the same branch, the in-progress run is canceled. Saves CI minutes and avoids confusing stale results.

**PostGIS service container.** Backend tests need a real PostgreSQL + PostGIS database — spatial queries can't be tested with SQLite. GitHub Actions `services` provides this.

**GDAL/GEOS system install.** The CI runner needs the same spatial libraries as the Docker container for GeoDjango to work.

**`--frozen-lockfile` / pinned versions.** CI installs exactly what's in the lockfile/requirements — no surprise upgrades.

---

## Frontend Quality Checks

| Check       | Tool       | Command             | What It Catches                                 |
| ----------- | ---------- | ------------------- | ----------------------------------------------- |
| Linting     | ESLint     | `pnpm lint`         | Code quality, React hooks rules, unused imports |
| Type safety | TypeScript | `pnpm tsc --noEmit` | Type errors without building                    |
| Formatting  | Prettier   | `pnpm format:check` | Inconsistent formatting                         |
| Tests       | Vitest     | `pnpm test:ci`      | Broken components, logic errors                 |
| Build       | Vite       | `pnpm build`        | Build errors, missing assets                    |

---

## Backend Quality Checks

| Check       | Tool   | Command                 | What It Catches                             |
| ----------- | ------ | ----------------------- | ------------------------------------------- |
| Linting     | Ruff   | `ruff check .`          | Code quality, import sorting, Django issues |
| Formatting  | Ruff   | `ruff format --check .` | Inconsistent formatting                     |
| Type safety | mypy   | `mypy .`                | Type errors                                 |
| Tests       | pytest | `pytest --cov`          | Broken logic, API regressions               |

---

## Pre-commit Hooks

[pre-commit](https://pre-commit.com/) runs checks automatically before each `git commit`, catching issues before they reach CI.

### `.pre-commit-config.yaml`

```yaml
repos:
  # General
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.6.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-yaml
      - id: check-json
      - id: check-added-large-files
        args: ["--maxkb=500"]
      - id: check-merge-conflict

  # Frontend
  - repo: local
    hooks:
      - id: frontend-lint
        name: Frontend ESLint
        entry: bash -c 'cd frontend && pnpm lint'
        language: system
        files: '^frontend/.*\.(ts|tsx)$'
        pass_filenames: false

      - id: frontend-format
        name: Frontend Prettier
        entry: bash -c 'cd frontend && pnpm format:check'
        language: system
        files: '^frontend/.*\.(ts|tsx|css|json)$'
        pass_filenames: false

  # Backend
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.4.0
    hooks:
      - id: ruff
        args: [--fix]
        files: "^backend/"
      - id: ruff-format
        files: "^backend/"
```

### Installation

```bash
# Install pre-commit (system-wide or in a virtualenv)
pip install pre-commit

# Install the hooks in the repo
pre-commit install

# Run against all files (first time)
pre-commit run --all-files
```

### Why Local Hooks for Frontend?

The frontend ESLint and Prettier configurations depend on `node_modules` being installed in `frontend/`. Using `repo: local` with a bash wrapper lets the hook run in the correct directory with the correct toolchain. The backend uses Ruff's official pre-commit hook directly since it's a standalone binary.

---

## Branch Protection Rules

Configure on GitHub (Settings → Branches → Branch protection rules):

**For `main` branch:**

- [x] Require a pull request before merging
- [x] Require status checks to pass before merging
  - Required checks:
    - `Frontend: Lint & Type Check`
    - `Frontend: Tests`
    - `Frontend: Build`
    - `Backend: Lint & Type Check`
    - `Backend: Tests`
- [x] Require branches to be up to date before merging
- [x] Require conversation resolution before merging
- [ ] Require signed commits (optional, nice-to-have)

---

## Future Considerations

These are **not part of the initial setup** but should be planned for:

### Deployment Pipeline

```yaml
# Future: .github/workflows/deploy.yml
# Triggered on push to main (after CI passes)
# - Build production Docker images
# - Push to container registry
# - Deploy to staging/production
```

### Staging Environment

- A staging environment that mirrors production
- Deployed automatically from `main` branch
- Used for QA and demo purposes

### Security Scanning

```yaml
# Future: GitHub CodeQL or Snyk for dependency vulnerability scanning
# Future: Trivy for Docker image scanning
```

### Performance Monitoring

- Lighthouse CI for frontend performance budgets
- Django Silk or similar for API performance profiling

### Database Migrations in CI

For production deployments, migrations need to be handled carefully:

- Run migrations as a separate step before deploying new code
- Use `python manage.py showmigrations` to verify migration state
- Consider backward-compatible migration strategies (expand-contract pattern)

---

## Implementation Checklist

- [ ] Create `.github/workflows/ci.yml`
- [ ] Verify frontend lint job passes
- [ ] Verify frontend test job passes
- [ ] Verify frontend build job passes
- [ ] Verify backend lint job passes
- [ ] Verify backend test job passes (with PostGIS service)
- [ ] Create `.pre-commit-config.yaml`
- [ ] Install pre-commit hooks locally
- [ ] Verify `pre-commit run --all-files` passes
- [ ] Configure branch protection rules on GitHub
- [ ] Document CI/CD in root README
