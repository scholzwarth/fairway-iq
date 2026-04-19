# Phase 3 — Backend Foundation

> **Spec:** 001-initial-creation / Phase 3
> **Status:** Draft
> **Depends on:** Phase 1 (monorepo structure exists)

## Goal

Set up the Django backend with Django REST Framework, establish the split settings pattern, configure authentication (JWT), set up CORS for frontend communication, and organize requirements files.

---

## Django Project Structure

```
backend/
├── config/                    # Project configuration (replaces default project dir)
│   ├── __init__.py
│   ├── asgi.py
│   ├── wsgi.py
│   ├── urls.py                # Root URL configuration
│   └── settings/              # Split settings module
│       ├── __init__.py        # Imports from environment-appropriate module
│       ├── base.py            # Shared settings (all environments)
│       ├── development.py     # Dev overrides (DEBUG=True, etc.)
│       └── production.py      # Production settings (security, allowed hosts)
│
├── apps/                      # Django applications
│   ├── __init__.py
│   ├── core/                  # Core app (shared models, utilities, health checks)
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py          # Abstract base models (TimestampedModel, etc.)
│   │   ├── views.py           # Health check endpoint
│   │   ├── urls.py
│   │   └── tests/
│   │       ├── __init__.py
│   │       └── test_health.py
│   └── users/                 # Custom user model (set up early, hard to change later)
│       ├── __init__.py
│       ├── apps.py
│       ├── models.py          # Custom User model
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       ├── admin.py
│       └── tests/
│           ├── __init__.py
│           └── test_models.py
│
├── requirements/              # Pip requirements, split by environment
│   ├── base.txt               # Shared dependencies
│   ├── development.txt        # Dev-only (includes base.txt)
│   └── production.txt         # Production-only (includes base.txt)
│
├── manage.py                  # Django management CLI
├── pyproject.toml             # Python tooling config (ruff, pytest, mypy)
├── conftest.py                # Root pytest fixtures
├── Dockerfile                 # Dev container (Phase 5)
└── .python-version            # Python version pin (3.12)
```

### Why `config/` Instead of a Project-Named Directory?

Django's `startproject` creates a directory like `fairwayiq/` that contains `settings.py`, `urls.py`, etc. Renaming it to `config/` makes the purpose self-documenting and avoids the confusing `fairwayiq/fairwayiq/` nesting pattern. The `DJANGO_SETTINGS_MODULE` env var points to `config.settings` instead.

### Why a Custom User Model From Day One?

Django's documentation [strongly recommends](https://docs.djangoproject.com/en/5.0/topics/auth/customizing/#using-a-custom-user-model-when-starting-a-project) setting up a custom user model at the start of a project, even if you don't need customizations yet. Changing the user model after migrations exist is extremely difficult. We start with a minimal custom model that extends `AbstractUser`.

---

## Split Settings Pattern

### `config/settings/__init__.py`

```python
"""
Settings module.

The DJANGO_SETTINGS_MODULE env var determines which settings file is used.
Default: config.settings.development
"""
```

### `config/settings/base.py`

Shared settings used by all environments:

```python
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "insecure-change-me")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.gis",          # GeoDjango for PostGIS
    # Third party
    "rest_framework",
    "corsheaders",
    "django_filters",
    # Local apps
    "apps.core",
    "apps.users",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",   # Must be before CommonMiddleware
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

AUTH_USER_MODEL = "users.User"

# DRF
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}

# JWT
from datetime import timedelta

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=30),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
}

# Database (overridden per environment if needed)
DATABASES = {
    "default": {
        "ENGINE": "django.contrib.gis.db.backends.postgis",
        "NAME": os.environ.get("POSTGRES_DB", "fairwayiq"),
        "USER": os.environ.get("POSTGRES_USER", "fairwayiq"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", ""),
        "HOST": os.environ.get("POSTGRES_HOST", "localhost"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
    }
}

# ... templates, static files, auth validators, internationalization, etc.

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
```

### `config/settings/development.py`

```python
from .base import *  # noqa: F401, F403

DEBUG = True

ALLOWED_HOSTS = ["*"]

# CORS — allow the Vite dev server
CORS_ALLOW_ALL_ORIGINS = True

# Django Debug Toolbar (optional, add when needed)
# INSTALLED_APPS += ["debug_toolbar"]
# MIDDLEWARE.insert(0, "debug_toolbar.middleware.DebugToolbarMiddleware")
# INTERNAL_IPS = ["127.0.0.1"]
```

### `config/settings/production.py`

```python
from .base import *  # noqa: F401, F403

DEBUG = False

ALLOWED_HOSTS = os.environ.get("DJANGO_ALLOWED_HOSTS", "").split(",")

# CORS — restrict to known frontend origins
CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CORS_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

# Security
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT = os.environ.get("SECURE_SSL_REDIRECT", "True") == "True"
```

### Setting the Active Settings Module

In development (via Docker Compose env or `.env`):

```bash
DJANGO_SETTINGS_MODULE=config.settings.development
```

In production:

```bash
DJANGO_SETTINGS_MODULE=config.settings.production
```

---

## Root URL Configuration

```python
# config/urls.py
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.core.urls")),
    path("api/users/", include("apps.users.urls")),
    # JWT auth endpoints
    path("api/auth/", include("apps.users.auth_urls")),
]
```

---

## Core App

The `core` app provides shared utilities and a health check endpoint:

### Abstract Base Model

```python
# apps/core/models.py
from django.db import models


class TimestampedModel(models.Model):
    """Abstract base model with created/updated timestamps."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

All domain models should inherit from `TimestampedModel` for consistent audit fields.

### Health Check

```python
# apps/core/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response({"status": "ok"})
```

```python
# apps/core/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
]
```

---

## Users App

### Custom User Model

```python
# apps/users/models.py
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """
    Custom user model. Extend as needed.

    Using a custom model from the start because switching the user model
    after initial migrations is extremely difficult in Django.
    """

    class Meta:
        db_table = "users"
```

### JWT Auth URLs

```python
# apps/users/auth_urls.py
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path("token/", TokenObtainPairView.as_view(), name="token-obtain"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
]
```

---

## Authentication Strategy

**JWT via `djangorestframework-simplejwt`** is the authentication mechanism:

- **Access tokens** (30 min lifetime) are sent in the `Authorization: Bearer <token>` header
- **Refresh tokens** (7 day lifetime) are used to obtain new access tokens without re-authenticating
- Tokens are **rotated on refresh** and old refresh tokens are blacklisted
- The frontend stores tokens in memory (not localStorage) and uses the refresh token to silently re-authenticate

### Why JWT Over Session Auth?

- **Stateless** — no server-side session storage needed
- **CORS-friendly** — works naturally with cross-origin API requests (separate frontend/backend ports)
- **Mobile-ready** — if a mobile app is added later, the same auth flow works

---

## CORS Configuration

The `django-cors-headers` package manages Cross-Origin Resource Sharing:

- **Development:** `CORS_ALLOW_ALL_ORIGINS = True` — allows the Vite dev server (`localhost:5173`) to call the Django API (`localhost:8000`)
- **Production:** `CORS_ALLOWED_ORIGINS` is set from an environment variable, restricting to known frontend domains

The `CorsMiddleware` must be placed **before** `CommonMiddleware` in the middleware stack to correctly handle preflight requests.

---

## Requirements Management

### `requirements/base.txt`

```
Django>=5.0,<6.0
djangorestframework>=3.15,<4.0
djangorestframework-simplejwt>=5.3,<6.0
django-cors-headers>=4.3,<5.0
django-filter>=24.0
psycopg[binary]>=3.1,<4.0
```

### `requirements/development.txt`

```
-r base.txt

# Testing
pytest>=8.0
pytest-django>=4.8
pytest-cov>=5.0
factory-boy>=3.3

# Linting & formatting
ruff>=0.4

# Type checking
mypy>=1.9
django-stubs>=5.0

# Development utilities
ipython>=8.0
django-extensions>=3.2
```

### `requirements/production.txt`

```
-r base.txt

gunicorn>=22.0
whitenoise>=6.6
sentry-sdk[django]>=2.0
```

### Why Not `pyproject.toml` for Dependencies?

Django projects with Docker typically use `requirements.txt` files because:

- `pip install -r requirements/development.txt` is the standard Docker layer caching pattern
- Split files (base/dev/prod) are cleaner than `[project.optional-dependencies]` groups
- No build system needed — Django isn't a distributable package

We still use `pyproject.toml` for **tool configuration** (ruff, pytest, mypy).

---

## Tooling Configuration

### `pyproject.toml`

```toml
[tool.ruff]
target-version = "py312"
line-length = 120
src = ["."]

[tool.ruff.lint]
select = [
    "E",    # pycodestyle errors
    "W",    # pycodestyle warnings
    "F",    # pyflakes
    "I",    # isort
    "B",    # flake8-bugbear
    "UP",   # pyupgrade
    "DJ",   # flake8-django
]
ignore = [
    "E501",  # line too long (handled by formatter)
]

[tool.ruff.lint.isort]
known-first-party = ["apps", "config"]

[tool.pytest.ini_options]
DJANGO_SETTINGS_MODULE = "config.settings.development"
python_files = ["tests.py", "test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = [
    "--strict-markers",
    "--tb=short",
    "-q",
]

[tool.mypy]
python_version = "3.12"
plugins = ["mypy_django_plugin.main"]
strict = false
warn_unused_configs = true
warn_redundant_casts = true

[tool.django-stubs]
django_settings_module = "config.settings.development"
```

---

## Implementation Checklist

- [ ] Create `backend/` directory structure
- [ ] Initialize Django project with `django-admin startproject config .`
- [ ] Restructure `config/settings.py` into the split settings module
- [ ] Create the `apps/` directory with `__init__.py`
- [ ] Create the `core` app inside `apps/`
- [ ] Create the `users` app with custom `User` model inside `apps/`
- [ ] Set `AUTH_USER_MODEL = "users.User"` in base settings
- [ ] Configure DRF with JWT authentication
- [ ] Set up CORS with `django-cors-headers`
- [ ] Create `requirements/base.txt`, `development.txt`, `production.txt`
- [ ] Create `pyproject.toml` with ruff, pytest, and mypy configuration
- [ ] Create `conftest.py` with basic fixtures
- [ ] Configure root `urls.py` with API and auth routes
- [ ] Run `python manage.py makemigrations` and verify migrations generate
- [ ] Run `python manage.py migrate` to verify database connectivity
- [ ] Run `pytest` to verify the test pipeline
- [ ] Run `ruff check .` to verify linting passes
