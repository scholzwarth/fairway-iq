# Phase 4 — Database Setup

> **Spec:** 001-initial-creation / Phase 4
> **Status:** Draft
> **Depends on:** Phase 3 (Django project exists), Phase 5 (Docker provides the PostGIS container)

## Goal

Configure PostgreSQL with PostGIS for geographic data support, establish database conventions, and set up Django's GeoDjango integration for spatial queries on golf course locations.

---

## Why PostGIS?

Golf courses are physical places. The core value proposition of FairwayIQ involves spatial operations:

| Use Case                       | Spatial Query                                     |
| ------------------------------ | ------------------------------------------------- |
| "Courses near me"              | `ST_DWithin(course.location, user_point, radius)` |
| "Courses in this map viewport" | `ST_Within(course.location, viewport_bbox)`       |
| "Distance to each course"      | `ST_Distance(course.location, user_point)`        |
| "Courses in this state/region" | `ST_Intersects(course.location, region_polygon)`  |

**Without PostGIS**, you'd compute distances in Python (slow, can't use indexes) or use inaccurate bounding-box approximations. **With PostGIS**, these queries use spatial indexes (GiST) and run in milliseconds even with tens of thousands of courses.

---

## PostgreSQL + PostGIS Container

The database runs as a Docker service using the official `postgis/postgis` image:

```yaml
# In docker-compose.yml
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
```

The `postgis/postgis` image automatically:

- Installs PostgreSQL 16 with PostGIS 3.4
- Creates the PostGIS extension in the template database
- No manual `CREATE EXTENSION postgis;` needed

---

## Django Database Configuration

### GeoDjango Backend

In `config/settings/base.py`, the database engine must be the PostGIS backend:

```python
DATABASES = {
    "default": {
        "ENGINE": "django.contrib.gis.db.backends.postgis",  # NOT django.db.backends.postgresql
        "NAME": os.environ.get("POSTGRES_DB", "fairwayiq"),
        "USER": os.environ.get("POSTGRES_USER", "fairwayiq"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", ""),
        "HOST": os.environ.get("POSTGRES_HOST", "db"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
    }
}
```

### Required Django App

```python
INSTALLED_APPS = [
    # ...
    "django.contrib.gis",  # GeoDjango
    # ...
]
```

### GDAL/GEOS Requirement

GeoDjango requires the **GDAL** and **GEOS** C libraries on the backend server. These are installed in the backend Dockerfile (see [Phase 5](./phase-5-dev-environment.md)):

```dockerfile
RUN apt-get update && apt-get install -y \
    gdal-bin \
    libgdal-dev \
    libgeos-dev \
    && rm -rf /var/lib/apt/lists/*
```

---

## Spatial Model Example

Here's what a golf course model with spatial data looks like:

```python
from django.contrib.gis.db import models as gis_models
from apps.core.models import TimestampedModel


class Course(TimestampedModel):
    """A public golf course."""

    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=2)
    zip_code = models.CharField(max_length=10)

    # Spatial field — stores latitude/longitude as a geographic point
    location = gis_models.PointField(
        geography=True,  # Use geography type for accurate distance calculations
        srid=4326,       # WGS 84 (standard GPS coordinate system)
    )

    # Course details
    holes = models.PositiveSmallIntegerField(default=18)
    par = models.PositiveSmallIntegerField(null=True, blank=True)
    year_built = models.PositiveSmallIntegerField(null=True, blank=True)
    website = models.URLField(blank=True)

    class Meta:
        db_table = "courses"
        ordering = ["name"]

    def __str__(self):
        return self.name
```

### Key Spatial Concepts

**`PointField` with `geography=True`**

- Stores coordinates as a geographic type (not geometric)
- Geographic type uses a spherical earth model, so `ST_Distance` returns meters (not degrees)
- SRID 4326 = WGS 84, the standard coordinate reference system used by GPS

**Creating a Point**

```python
from django.contrib.gis.geos import Point

# Point(longitude, latitude) — note: longitude first!
location = Point(-73.9857, 40.7484, srid=4326)
```

**Spatial Queries**

```python
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D

user_location = Point(-73.9857, 40.7484, srid=4326)

# Courses within 25 miles
Course.objects.filter(location__distance_lte=(user_location, D(mi=25)))

# Courses ordered by distance
Course.objects.annotate(
    distance=Distance("location", user_location)
).order_by("distance")
```

---

## Database Naming Conventions

| Entity             | Convention                            | Example                  |
| ------------------ | ------------------------------------- | ------------------------ |
| Table names        | snake_case, plural (via `db_table`)   | `courses`, `users`       |
| Column names       | snake_case (Django default)           | `created_at`, `zip_code` |
| Foreign keys       | `<related_model>_id` (Django default) | `course_id`              |
| Indexes            | `ix_<table>_<column>`                 | `ix_courses_state`       |
| Unique constraints | `uq_<table>_<column>`                 | `uq_courses_slug`        |
| Spatial indexes    | auto-created by GeoDjango             | `courses_location_id`    |

### Why Explicit `db_table`?

Django's default table naming (`<app_label>_<model_name>`) produces names like `golf_courses_course`. Setting `db_table = "courses"` explicitly produces cleaner names and makes raw SQL / database administration easier.

---

## Migration Strategy

### Initial Migrations

1. **Create migrations** after all initial models are defined:

   ```bash
   python manage.py makemigrations
   ```

2. **Apply migrations** to create tables:

   ```bash
   python manage.py migrate
   ```

3. **PostGIS extension** is automatically available in the `postgis/postgis` Docker image. If using a standard PostgreSQL instance, the first migration would need:

   ```python
   from django.contrib.postgres.operations import CreateExtension

   class Migration(migrations.Migration):
       operations = [
           CreateExtension("postgis"),
       ]
   ```

### Migration Best Practices

- **Never edit a migration that has been committed and pushed.** Create a new migration instead.
- **Avoid data migrations in the same file as schema migrations.** Separate them for clarity and reversibility.
- **Name migrations descriptively** when they contain important logic:
  ```bash
  python manage.py makemigrations --name add_location_to_courses
  ```
- **Review generated migrations before committing.** Django's auto-generated migrations are usually correct, but spatial field migrations should be verified.
- **Keep migrations small.** One model change = one migration, when practical.

---

## Data Considerations

### Coordinate System

All geographic data uses **SRID 4326 (WGS 84)** — the standard GPS coordinate system. This is what Google Maps, Mapbox, and every mapping API uses.

### Precision

PostgreSQL's `geography` type uses `double precision` (float64) for coordinates, which provides sub-millimeter precision. More than sufficient for golf course locations.

### Spatial Indexes

GeoDjango automatically creates a **GiST spatial index** on `PointField` columns. This makes spatial queries (`distance_lte`, `within`, `intersects`) use the index instead of doing full table scans.

For the expected data size (tens of thousands of US public courses), a single spatial index is sufficient. No partitioning or specialized indexing strategies are needed.

### Bulk Data Loading

When loading initial course data (from a CSV, API, or scrape):

```python
from django.contrib.gis.geos import Point

courses = [
    Course(
        name="Bethpage Black",
        location=Point(-73.4535, 40.7514, srid=4326),
        # ... other fields
    )
    for row in course_data
]

Course.objects.bulk_create(courses, batch_size=500)
```

---

## Local Database Access

For development, PostgreSQL is accessible directly from the host:

```bash
# Via Docker
docker compose exec db psql -U fairwayiq -d fairwayiq

# Via host (if psql is installed locally)
psql -h localhost -p 5432 -U fairwayiq -d fairwayiq
```

### Useful PostGIS Queries

```sql
-- Verify PostGIS is installed
SELECT PostGIS_Version();

-- Check spatial reference systems
SELECT srid, srtext FROM spatial_ref_sys WHERE srid = 4326;

-- Find courses within 10 miles of a point (example)
SELECT name, ST_Distance(location, ST_SetSRID(ST_MakePoint(-73.9857, 40.7484), 4326)) AS distance_meters
FROM courses
WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint(-73.9857, 40.7484), 4326), 16093)  -- 16093 meters ≈ 10 miles
ORDER BY distance_meters;
```

---

## Implementation Checklist

- [ ] Verify `postgis/postgis:16-3.4` image works in Docker Compose
- [ ] Verify GeoDjango backend (`django.contrib.gis.db.backends.postgis`) connects
- [ ] Install GDAL/GEOS in backend Dockerfile
- [ ] Add `django.contrib.gis` to `INSTALLED_APPS`
- [ ] Verify `python manage.py migrate` runs successfully with PostGIS
- [ ] Create a test model with `PointField` and verify spatial queries work
- [ ] Verify spatial index is created automatically
- [ ] Document the database connection string format for team reference
