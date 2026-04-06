# Orbix Backend

Django 5 + DRF API server for the Orbix LMS.

## Commands

- `uv run python manage.py runserver` — start dev server on :8000
- `uv run python manage.py check` — validate configuration
- `uv run python manage.py makemigrations` — create new migrations
- `uv run python manage.py migrate` — apply migrations
- `uv run python manage.py createsuperuser` — create admin user
- `uv run python manage.py test` — run tests
- `uv run python manage.py shell` — Django shell

## Structure

```
config/          — settings.py, urls.py, wsgi.py
apps/
  core/          — BaseModel, permissions, SchoolFilterMixin, DashboardView
  accounts/      — Custom User (email auth), ParentStudent, JWT auth, invite, CSV import
  schools/       — School model (tenant)
  courses/       — Course, Enrollment
  attendance/    — AttendanceSession, AttendanceRecord
  assignments/   — Assignment, Submission
  forum/         — Thread, Reply
```

## Key Conventions

- **Database**: SQLite for local dev (`DB_ENGINE=sqlite3`), PostgreSQL for Docker/prod (`DB_ENGINE=postgresql`).
- **Auth**: JWT via simplejwt. No session auth. `AUTH_USER_MODEL = "accounts.User"`.
- **User model**: Email-based login (no username). Role field: ADMIN/TEACHER/STUDENT/PARENT.
- **Multi-tenancy**: `school` FK on User and all data models. Every view must filter by `request.user.school`.
- **Permissions**: Custom classes in `core/permissions.py` — `IsAdmin`, `IsTeacher`, `IsAdminOrTeacher`, etc. Use `get_permissions()` override for per-method control.
- **Serializers**: Read serializers include computed `_name` fields (e.g., `teacher_name`). Write serializers are separate (e.g., `CourseCreateSerializer`). Create endpoints should return the read serializer for the response.
- **Pagination**: Global `PageNumberPagination` (25/page). Endpoints returning flat arrays must set `pagination_class = None`.
- **File uploads**: `Submission.file` validated for extension whitelist + 10MB size limit in `SubmissionCreateSerializer`.
- **Atomic writes**: Attendance upsert wrapped in `transaction.atomic()` with `select_for_update()`.

## Environment Variables

See `../.env.example`. Key vars: `SECRET_KEY`, `DEBUG`, `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `CORS_ALLOWED_ORIGINS`.
