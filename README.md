# Orbix

A multi-tenant Learning Management System (LMS) for K-12 schools, built as a SaaS platform.

## Tech Stack

- **Backend**: Django 5 + Django REST Framework, JWT auth, PostgreSQL
- **Frontend**: Next.js 16 (App Router) + shadcn/ui + Tailwind CSS
- **Infrastructure**: Docker Compose

## Feature Progress

| Feature | Backend | Frontend | Status |
|---------|---------|----------|--------|
| Multi-tenancy (row-level school isolation) | Done | Done | Ready |
| JWT Auth (login, refresh, logout, token rotation) | Done | Done | Ready |
| Role-based access (Admin, Teacher, Student, Parent) | Done | Done | Ready |
| Dashboard (role-specific stats) | Done | Done | Ready |
| Courses (CRUD, enrollment, course cards) | Done | Done | Ready |
| Attendance (marking grid, history, summary) | Done | Done | Ready |
| Assignments (create, submit, grade, submissions list) | Done | Done | Ready |
| Forum (threads, replies, pinning) | Done | Done | Ready |
| Parent Dashboard (child selector, per-child stats/assignments) | Done | Done | Ready |
| User Management (invite, CSV import) | Done | — | Planned |
| School Settings | Done | — | Planned |
| Polish (responsive, search, loading states) | — | — | Planned |

## Quick Start

### Prerequisites

- Python 3.12+ and [uv](https://docs.astral.sh/uv/)
- Node.js 20+ and pnpm
- PostgreSQL (optional — SQLite works for dev)

### Backend

```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
```

Runs on `http://localhost:8000`.

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Runs on `http://localhost:3000`.

### Docker (both + PostgreSQL)

Requires [Docker](https://docs.docker.com/get-docker/) and Docker Compose.

```bash
# 1. Build and start all services (PostgreSQL + Django + Next.js)
docker-compose up --build

# 2. In a separate terminal, run migrations inside the backend container
docker-compose exec backend uv run python manage.py migrate

# 3. (Optional) Create a superuser
docker-compose exec backend uv run python manage.py createsuperuser
```

This starts:
- **PostgreSQL** on `localhost:5432` (user: `orbix`, password: `orbix`, db: `orbix`)
- **Django backend** on `http://localhost:8000` (connected to PostgreSQL)
- **Next.js frontend** on `http://localhost:3000` (proxies API to backend)

To stop: `docker-compose down` (add `-v` to also remove the database volume).

To rebuild after code changes: `docker-compose up --build`.

**Environment variables** are pre-configured in `docker-compose.yml` for local development. For production, create a `.env` file based on `.env.example` and update secrets.

### Seed Data

The migration `0002_seed_dummy_data` auto-populates the database with a school, users, courses, attendance, assignments, and forum posts.

All seed users share the password `password123`:

| Role | Email |
|------|-------|
| Superuser | `admin@orbix.dev` |
| School Admin | `admin@greenwood.edu` |
| Teacher | `sarah.chen@greenwood.edu` |
| Student | `alex.j@greenwood.edu` |
| Parent | `parent.johnson@gmail.com` |

## Project Structure

```
orbix/
├── backend/
│   ├── config/          # Django settings, URLs, WSGI
│   └── apps/
│       ├── core/        # Base model, permissions, dashboard endpoint
│       ├── accounts/    # Custom User model, JWT auth, invite, CSV import
│       ├── schools/     # School (tenant) model
│       ├── courses/     # Course, Enrollment
│       ├── attendance/  # AttendanceSession, AttendanceRecord
│       ├── assignments/ # Assignment, Submission
│       └── forum/       # Thread, Reply
├── frontend/
│   └── src/
│       ├── app/         # Next.js pages (auth, dashboard, courses, etc.)
│       ├── components/  # UI components (shadcn/ui, layout, shared, feature)
│       ├── hooks/       # useApi, useMutation, useAuth
│       └── lib/         # API client, auth helpers, types, utils
├── docker-compose.yml
└── .env.example
```

## API

All endpoints are under `/api/`. Auth uses JWT Bearer tokens.

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/auth/login/` | POST | JWT login |
| `/api/auth/refresh/` | POST | Refresh token |
| `/api/auth/logout/` | POST | Blacklist refresh token |
| `/api/users/me/` | GET, PATCH | Current user profile |
| `/api/users/` | GET | List users (admin) |
| `/api/users/invite/` | POST | Invite user (admin) |
| `/api/users/bulk-import/` | POST | CSV import (admin) |
| `/api/schools/me/` | GET, PATCH | Current school |
| `/api/dashboard/` | GET | Role-specific stats |
| `/api/courses/` | GET, POST | List/create courses |
| `/api/courses/:id/` | GET, PUT, PATCH, DELETE | Course detail |
| `/api/courses/:id/students/` | GET | Enrolled students |
| `/api/courses/:id/attendance/` | GET, POST | Attendance sessions |
| `/api/courses/:id/attendance/summary/` | GET | Per-student summary |
| `/api/courses/:id/assignments/` | GET, POST | Assignments |
| `/api/assignments/:id/submit/` | POST | Student submission |
| `/api/assignments/:id/submissions/:sid/` | PATCH | Grade submission |
| `/api/courses/:id/threads/` | GET, POST | Forum threads |
| `/api/threads/:id/replies/` | GET, POST | Thread replies |

## License

Private project.
