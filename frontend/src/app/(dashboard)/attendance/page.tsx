'use client'

import Link from 'next/link'
import { ClipboardCheck, BookOpen, ArrowRight, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { useAuth } from '@/hooks/use-auth'
import { useApi } from '@/hooks/use-api'
import type { Course, PaginatedResponse } from '@/lib/types'

export default function AttendancePage() {
  const { role } = useAuth()
  const { data, error, isLoading } = useApi<PaginatedResponse<Course>>('/courses/')
  const courses = data?.results ?? []

  const description =
    role === 'STUDENT'
      ? 'View your attendance records across all courses.'
      : role === 'PARENT'
        ? "View your child's attendance records."
        : 'Track and manage attendance across your courses.'

  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Attendance"
        description={description}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          Failed to load courses. Please try refreshing.
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <Skeleton className="size-10 rounded-xl" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="mt-4 h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !error && courses.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No courses"
          description="You don't have any courses yet. Attendance tracking will be available once you're enrolled in a course."
        />
      ) : !error ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link key={course.id} href={`/courses/${course.id}?tab=attendance`}>
              <Card className="group cursor-pointer transition-all duration-200 hover:border-teal/20 hover:shadow-md hover:shadow-teal/5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-teal/10">
                      <ClipboardCheck className="size-5 text-teal" />
                    </div>
                    <Badge
                      variant="secondary"
                      className={course.is_active
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-muted text-muted-foreground'}
                    >
                      {course.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-heading text-base font-semibold group-hover:text-teal transition-colors">
                      {course.title}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {course.code}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-xs text-muted-foreground">
                      {course.enrolled_count} students
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-teal opacity-0 transition-opacity group-hover:opacity-100">
                      View Attendance
                      <ArrowRight className="size-3" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}
