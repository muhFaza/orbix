import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Auth is enforced client-side via the AuthProvider in the dashboard layout.
 * JWT tokens are stored in localStorage (not httpOnly cookies), so the
 * middleware cannot verify auth server-side. The dashboard layout's
 * DashboardShell component redirects unauthenticated users to /login.
 *
 * For production, consider migrating to httpOnly cookie-based tokens
 * and adding server-side verification here.
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
