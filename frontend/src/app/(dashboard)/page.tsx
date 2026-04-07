'use client'

import { useSearchParams } from 'next/navigation'
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  TrendingUp,
  Users,
  AlertCircle,
  Inbox,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ChildSelector } from '@/components/shared/child-selector'
import { useAuth } from '@/hooks/use-auth'
import { useApi } from '@/hooks/use-api'
import type { DashboardStats } from '@/lib/types'

const statConfig = [
  {
    key: 'total_courses' as const,
    label: 'Total Courses',
    icon: BookOpen,
    accent: 'bg-teal/10 text-teal',
  },
  {
    key: 'attendance_rate' as const,
    label: 'Attendance Rate',
    icon: ClipboardCheck,
    accent: 'bg-emerald-500/10 text-emerald-600',
    suffix: '%',
  },
  {
    key: 'pending_assignments' as const,
    label: 'Pending Assignments',
    icon: FileText,
    accent: 'bg-amber-500/10 text-amber-600',
  },
  {
    key: 'active_students' as const,
    label: 'Active Students',
    icon: Users,
    accent: 'bg-violet-500/10 text-violet-600',
  },
]

export default function DashboardPage() {
  const { user, role } = useAuth()
  const searchParams = useSearchParams()
  const childId = searchParams.get('child')
  const dashboardUrl =
    role === 'PARENT' && childId
      ? `/dashboard/?child_id=${childId}`
      : '/dashboard/'
  const { data, error, isLoading } = useApi<DashboardStats>(dashboardUrl)

  return (
    <div className="stagger-children space-y-8">
      {/* Greeting */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {user?.first_name || 'there'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening across your courses today.
          </p>
        </div>
        <ChildSelector />
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="relative overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="size-10 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))
          : error
            ? (
              <div className="col-span-full flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                Failed to load dashboard stats. Please try refreshing.
              </div>
            )
            : statConfig.map((stat) => (
              <Card key={stat.key} className="relative overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {role === 'PARENT' && stat.key === 'active_students' ? 'Children' : stat.label}
                      </p>
                      <p className="mt-2 font-heading text-3xl font-bold tracking-tight">
                        {data?.stats[stat.key] ?? 0}
                        {stat.suffix ?? ''}
                      </p>
                    </div>
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${stat.accent}`}
                    >
                      <stat.icon className="size-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {/* Recent Activity */}
      <div>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-base font-semibold">
                Recent Activity
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                Today
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted">
                <Inbox className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                No recent activity
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Activity from courses, assignments, and attendance will appear here.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
