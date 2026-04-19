# Spec: Base Infrastructure for a Django + React TypeScript Project

## Goal

Create a base full-stack project infrastructure using:

- Django for the backend
- Django REST Framework (DRF) for the API
- React + TypeScript for the frontend
- Vite for frontend tooling
- Separate backend and frontend applications in one repo
- CORS configuration for local development

This spec follows the core approach from the referenced demo project:
- Django and React run as separate apps
- React consumes Django API endpoints over HTTP
- DRF is used to expose API data
- CORS is enabled so the frontend can call the backend during development

This version updates the frontend to use **React + TypeScript** instead of plain JavaScript.

---

## Architecture

### High-level design

The application should be structured as two separately runnable apps:

- `backend/` → Django + DRF API
- `frontend/` → React + TypeScript + Vite SPA

Communication flow:

1. React app runs locally on its own dev server
2. Django app runs locally on its own dev server
3. React calls Django API endpoints via HTTP
4. Django returns JSON responses
5. CORS is configured to allow frontend requests during development

### Why this approach

This setup is a good base infrastructure because it:

- keeps frontend and backend concerns separate
- is easy to reason about during development
- works well for local dev and future containerization
- is simple to evolve into Docker, CI/CD, authentication, and PostgreSQL later

---

## Initial Folder Structure

```txt
project-root/
  backend/
    manage.py
    requirements.txt
    .env
    config/
    api/
  frontend/
    package.json
    tsconfig.json
    vite.config.ts
    src/
  .gitignore
  README.md
```

Preferred expanded backend structure:

```txt
backend/
  manage.py
  requirements.txt
  .env
  config/
    __init__.py
    settings.py
    urls.py
    asgi.py
    wsgi.py
  api/
    __init__.py
    apps.py
    urls.py
    views.py
    serializers.py
    models.py
    tests.py
```

Preferred expanded frontend structure:

```txt
frontend/
  package.json
  tsconfig.json
  vite.config.ts
  index.html
  src/
    main.tsx
    App.tsx
    api/
      client.ts
    types/
      api.ts
    components/
    pages/
```

---

## Backend Requirements

### Python packages

Install the following packages:

- `django`
- `djangorestframework`
- `django-cors-headers`

Optional but recommended:

- `python-dotenv` or `django-environ`
- `pytest`
- `pytest-django`
- `ruff`

### Backend responsibilities

The Django backend should:

- expose API routes under `/api/`
- return JSON only for the initial infrastructure
- include one health/demo endpoint for connectivity testing
- support local development with CORS enabled for the frontend origin

### Example backend endpoint

Minimum demo endpoint:

- `GET /api/hello/`

Response:

```json
{
  "message": "Hello from Django"
}
```

This endpoint exists only to prove the frontend-backend connection works.

---

## Frontend Requirements

### Frontend stack

Use:

- React
- TypeScript
- Vite

Create the app with:

```bash
npm create vite@latest frontend -- --template react-ts
```

or the equivalent package-manager command.

### Frontend responsibilities

The React app should:

- render a basic page
- fetch data from Django on mount
- display loading, success, and error states
- keep API logic isolated in a small client module

### Example frontend behavior

On page load:

1. call `GET http://localhost:8000/api/hello/`
2. store the response in React state
3. render the returned message

---

## Local Development Ports

Use explicit local defaults:

- Django backend: `http://localhost:8000`
- React frontend: `http://localhost:5173`

These values should be configurable via environment variables later, but hard-coded defaults are acceptable for the initial setup.

---

## CORS Configuration

### Requirement

The backend must allow requests from the frontend dev server origin.

### Expected local dev origin

```txt
http://localhost:5173
```

### Django configuration requirements

Add `corsheaders` to installed apps and middleware.

Allow at least:

- `http://localhost:5173`

Do not use unrestricted CORS in production.

---

## Backend Implementation Notes

### Create project

Inside `backend/`:

```bash
django-admin startproject config .
python manage.py startapp api
```

### Register apps

In Django settings:

- add `rest_framework`
- add `corsheaders`
- add `api`

### Middleware

Ensure `CorsMiddleware` is added in the appropriate middleware order.

### URLs

Root URLs should include:

- `/api/` routed to the `api` app

App URLs should define:

- `/hello/`

### Views

For the initial demo, use a DRF function-based or class-based view returning JSON.

Example response shape:

```json
{
  "message": "Hello from Django"
}
```

---

## Frontend Implementation Notes

### API client

Create a small API wrapper in:

`src/api/client.ts`

Responsibilities:

- hold backend base URL
- make fetch calls
- normalize JSON parsing
- throw clear errors on failed HTTP responses

### TypeScript types

Create API response types under:

`src/types/api.ts`

Example:

```ts
export type HelloResponse = {
  message: string;
};
```

### React app

`App.tsx` should:

- use `useEffect` to fetch once on mount
- use `useState` for `loading`, `data`, and `error`
- render all three states cleanly

---

## Environment Variables

### Backend

Backend `.env` should support at minimum:

```env
DEBUG=True
SECRET_KEY=replace-me
ALLOWED_HOSTS=localhost,127.0.0.1
```

Future-ready additions:

- database connection settings
- frontend origin
- CORS allow-list
- environment name

### Frontend

Frontend `.env` should support at minimum:

```env
VITE_API_BASE_URL=http://localhost:8000
```

The frontend must not hardcode production URLs.

---

## Initial Commands

### Backend setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install django djangorestframework django-cors-headers
django-admin startproject config .
python manage.py startapp api
python manage.py migrate
python manage.py runserver
```

### Frontend setup

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm run dev
```

---

## Acceptance Criteria

### Base infrastructure acceptance criteria

- A `backend/` Django app exists and runs locally
- A `frontend/` React + TypeScript app exists and runs locally
- Backend exposes `GET /api/hello/`
- Frontend calls backend successfully from a separate origin
- CORS is configured so the request succeeds in local development
- Frontend displays returned backend data
- API URL is environment-driven on the frontend
- Project structure is clean and ready for authentication, CRUD, and Docker later

---

## Non-Goals for Phase 1

The base infrastructure should **not** include yet:

- authentication
- database models beyond defaults
- PostgreSQL
- Docker
- Redux or Zustand
- production deployment
- SSR
- background jobs
- WebSocket support

These can be added after the basic frontend-backend connection is proven.

---

## Phase 2 Recommended Extensions

After the base infrastructure is working, add in this order:

1. API routing conventions
2. shared error response shape
3. PostgreSQL
4. environment variable validation
5. linting and formatting
6. unit tests on both sides
7. Docker and Docker Compose
8. authentication (session or JWT)
9. OpenAPI schema generation
10. generated TypeScript API client

---

## Recommended Defaults

### Backend

- Django app name: `api`
- Django project name: `config`

### Frontend

- React + TypeScript via Vite
- API helpers under `src/api`
- response types under `src/types`

### Routing

- prefix all backend routes with `/api`

### Naming

- keep backend response payloads simple and consistent
- use camelCase in frontend TypeScript types only if you intentionally transform them
- otherwise preserve backend JSON shape as-is

---

## Example Deliverables

At the end of this spec, the project should have:

### Backend

- running Django project
- DRF installed and configured
- CORS configured
- test endpoint available

### Frontend

- running React + TypeScript app
- API client file
- typed response model
- basic UI rendering backend data

---

## Example Future Enhancements

This base can evolve into either:

### Option A: Split deployment

- frontend deployed separately
- backend deployed separately
- frontend points to deployed API

### Option B: Unified infrastructure repo

- same repo
- separate deploy targets
- shared CI/CD pipeline

### Option C: Full monorepo orchestration

- same structure
- add task runner or workspace tooling later

---

## Notes on the React + TypeScript adaptation

The original demo summary describes React integration with Django using DRF and Vite, but not specifically TypeScript. This spec updates the frontend to use:

- `react-ts` Vite template
- typed API responses
- `client.ts` abstraction for requests
- cleaner long-term maintainability for frontend code

This TypeScript change does not alter the backend architecture.
