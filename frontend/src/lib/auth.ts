import api from './api'
import type { AuthTokens, LoginCredentials, User } from './types'

export async function login(credentials: LoginCredentials): Promise<User> {
  const { data: tokens } = await api.post<AuthTokens>(
    '/auth/login/',
    credentials
  )
  localStorage.setItem('access_token', tokens.access)
  localStorage.setItem('refresh_token', tokens.refresh)

  const user = await getUser()
  return user
}

export async function logout(): Promise<void> {
  try {
    const refreshToken = localStorage.getItem('refresh_token')
    if (refreshToken) {
      await api.post('/auth/logout/', { refresh: refreshToken })
    }
  } catch {
    // Silently fail -- we still want to clear local state
  } finally {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }
}

export async function getUser(): Promise<User> {
  const { data } = await api.get<User>('/users/me/')
  return data
}

export async function refreshToken(): Promise<string | null> {
  const refresh = localStorage.getItem('refresh_token')
  if (!refresh) return null

  try {
    const { data } = await api.post<{ access: string; refresh?: string }>(
      '/auth/refresh/',
      { refresh }
    )
    localStorage.setItem('access_token', data.access)
    if (data.refresh) {
      localStorage.setItem('refresh_token', data.refresh)
    }
    return data.access
  } catch {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    return null
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('access_token')
}

export function isAuthenticated(): boolean {
  return !!getStoredToken()
}
