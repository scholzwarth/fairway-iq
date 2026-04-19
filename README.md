# FairwayIQ

**Golf intelligence platform** — discover, compare, and understand public golf courses through interactive maps and data-rich dashboards.

## Tech Stack

| Layer    | Technology                       |
| -------- | -------------------------------- |
| Frontend | React · TypeScript · Vite        |
| Backend  | Django · Django REST Framework   |
| Database | SQLite (dev) / PostgreSQL (prod) |

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend runs at **http://localhost:8000**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

### Verify connectivity

Open http://localhost:5173 — you should see the message "Hello from Django" fetched from the backend API.

## Project Structure

```
fairway-iq/
├── backend/
│   ├── config/        # Django project settings, urls, wsgi/asgi
│   ├── api/           # DRF API app (views, urls, models, tests)
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/       # API client (fetch wrapper)
│   │   ├── types/     # TypeScript type definitions
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env
├── specs/             # Project specifications
├── .editorconfig
├── .env.example
└── README.md
```

## API Endpoints

| Method | Path          | Description          |
| ------ | ------------- | -------------------- |
| GET    | `/api/hello/` | Health/demo endpoint |

## Environment Variables

### Backend (`backend/.env`)

| Variable        | Default                | Description          |
| --------------- | ---------------------- | -------------------- |
| `DEBUG`         | `True`                 | Django debug mode    |
| `SECRET_KEY`    | (insecure dev default) | Django secret key    |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1`  | Allowed host headers |

### Frontend (`frontend/.env`)

| Variable            | Default                 | Description     |
| ------------------- | ----------------------- | --------------- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend API URL |

## Specs & Documentation

Detailed project specifications live in the [`specs/`](./specs/) directory.
