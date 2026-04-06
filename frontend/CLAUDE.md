@AGENTS.md

# Orbix Frontend

Next.js 16 (App Router) + shadcn/ui + Tailwind CSS.

## Commands

- `pnpm dev` — start dev server on :3000
- `pnpm build` — production build (use this for verification, not dev)
- `pnpm lint:fix` — run ESLint with auto-fix
- Do NOT use `npm` — use `pnpm` for everything.

## Structure

```
src/
  app/
    (auth)/login/       — login page (public)
    (dashboard)/        — protected pages (sidebar layout)
      page.tsx          — dashboard with role-specific stats
      courses/          — course list + detail (tabbed: overview, attendance, assignments, forum)
      attendance/       — standalone attendance page
      assignments/      — assignments page (placeholder)
      forum/            — forum page (placeholder)
      users/            — user management (admin, placeholder)
      settings/         — school settings (admin, placeholder)
  components/
    ui/                 — shadcn/ui components (Base UI primitives, NOT Radix)
    layout/             — sidebar, top-bar, nav-item
    shared/             — page-header, empty-state
    attendance/         — mark-attendance-dialog, session-list, summary-table
    courses/            — create-course-dialog
  hooks/
    use-api.ts          — useApi<T>(url) for GET, useMutation<T>(method) for POST/PATCH
    use-auth.tsx        — AuthProvider context, useAuth() hook
  lib/
    api.ts              — Axios client with JWT interceptors + auto-refresh
    auth.ts             — login, logout, getUser, refreshToken helpers
    types.ts            — TypeScript interfaces matching backend serializer output
    utils.ts            — cn() helper, getInitials()
    constants.ts        — STATUS_BADGE map, shared constants
```

## Key Conventions

- **Next.js 16**: Uses `use(params)` for dynamic route params. Middleware uses new conventions.
- **shadcn/ui**: Based on Base UI primitives (NOT Radix). Dialog uses `render` prop, not `asChild`. Check existing components for patterns before writing new ones.
- **API client**: Base URL is `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`). Axios instance at `lib/api.ts` with baseURL `/api`. Paths in hooks should NOT include `/api/` prefix — e.g., `useApi('/courses/')`.
- **Auth**: JWT tokens in localStorage. `useAuth()` provides `user`, `role`, `isAuthenticated`, `login()`, `logout()`.
- **Types**: Must match backend serializer output exactly. Foreign keys are IDs with `_name` computed fields (e.g., `teacher: number` + `teacher_name: string`). Paginated responses wrapped in `PaginatedResponse<T>`.
- **Role-based rendering**: Use `useAuth()` to get role. Gate UI with `role === 'TEACHER'` etc. Don't fetch endpoints the user's role can't access.
- **Tab deep linking**: Course detail tabs support `?tab=attendance` URL params via `useSearchParams()`.
- **Design**: Teal accent (#0d9488), dark sidebar (#0f172a), off-white content. Plus Jakarta Sans headings, DM Sans body.
- **Error handling**: `useMutation` extracts DRF error messages from `response.data.detail` or field errors.
