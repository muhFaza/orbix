# Orbix LMS

Multi-tenant K-12 SaaS LMS. Django backend + Next.js frontend.

## Feature Status

- [x] Multi-tenancy, JWT auth, role-based access (4 roles)
- [x] Dashboard with role-specific stats
- [x] Courses — CRUD, enrollment, course cards
- [x] Attendance — marking grid, session history, per-student summary
- [x] Assignments — create, file upload submit, grading, submissions list
- [x] Forum — threads, replies, pinning (teacher/admin only)
- [x] Parent Dashboard — child selector, per-child stats, assignment status badges
- [ ] User Management UI — invite users, CSV bulk import
- [ ] School Settings UI — name, logo, branding
- [ ] Polish — responsive design, search, loading/empty states cleanup

## Commands

- **Backend**: `cd backend && uv run python manage.py runserver`
- **Frontend**: `cd frontend && pnpm dev`
- **Backend check**: `cd backend && uv run python manage.py check`
- **Frontend build**: `cd frontend && pnpm build`
- **Frontend lint**: `cd frontend && pnpm lint:fix`
- **Migrations**: `cd backend && uv run python manage.py makemigrations && uv run python manage.py migrate`
- **Docker**: `docker-compose up`

## Architecture

- **Multi-tenancy**: Row-level isolation via `school` FK on all models. Every view filters by `request.user.school`.
- **Auth**: JWT via djangorestframework-simplejwt. Access token 60min, refresh 7 days. Token blacklisting on logout.
- **Roles**: ADMIN, TEACHER, STUDENT, PARENT. Permissions enforced via DRF permission classes in `apps/core/permissions.py`.
- **API**: Django REST Framework. Paginated (25/page) for list views via `PageNumberPagination`. Attendance/summary endpoints explicitly set `pagination_class = None` for flat arrays.
- **Frontend**: Next.js 16 App Router. `useApi<T>(url)` for GET, `useMutation<T>(method)` for mutations. Auth context via `useAuth()`.

## Conventions

- Backend apps live in `backend/apps/`. Each app has models, serializers, views, urls, admin.
- Frontend pages live in `frontend/src/app/`. Route groups: `(auth)` for login, `(dashboard)` for protected pages.
- shadcn/ui uses Base UI primitives (not Radix). Dialog uses `render` prop, not `asChild`.
- All shared utilities in `frontend/src/lib/utils.ts` and `frontend/src/lib/constants.ts`.
- Teacher ownership is enforced on write endpoints (attendance, assignments). Teachers can only modify their own courses.
- Use `pnpm` not `npm`. Do not run `pnpm run dev` for testing — use `pnpm build`.

## Key Patterns

- Views use `get_permissions()` override for per-method permissions (e.g., POST = admin/teacher, GET = authenticated).
- `SchoolFilterMixin` in `apps/core/mixins.py` auto-filters viewset querysets by school.
- Frontend types in `frontend/src/lib/types.ts` must match backend serializer output. Foreign keys returned as IDs with computed `_name` fields (e.g., `teacher: number` + `teacher_name: string`).
- Attendance POST is an upsert — `get_or_create` on (course, date), replaces records if session exists. Wrapped in `transaction.atomic()`.

## Seed Data

Migration `accounts/0002_seed_dummy_data.py` populates dev data. All users: `password123`. Reverse with `python manage.py migrate accounts 0001`.
