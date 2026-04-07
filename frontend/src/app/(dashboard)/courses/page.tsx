'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { BookOpen, Users as UsersIcon, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { ChildSelector } from '@/components/shared/child-selector'
import { useAuth } from '@/hooks/use-auth'
import { useApi } from '@/hooks/use-api'
import { CreateCourseDialog } from '@/components/courses/create-course-dialog'
import type { Course, PaginatedResponse } from '@/lib/types'

const gradeColors: Record<string, string> = {
  'Grade 9': 'bg-violet-500/10 text-violet-600',
  'Grade 10': 'bg-teal/10 text-teal',
  'Grade 11': 'bg-amber-500/10 text-amber-600',
  'Grade 12': 'bg-rose-500/10 text-rose-600',
}

function getGradeLabel(grade_level: string): string {
  if (grade_level.toLowerCase().startsWith('grade')) return grade_level
  return grade_level ? `Grade ${grade_level}` : 'N/A'
}

export default function CoursesPage() {
  const { role } = useAuth()
  const searchParams = useSearchParams()
  const childId = searchParams.get('child')
  const canCreate = role === 'ADMIN' || role === 'TEACHER'

  const coursesUrl =
    role === 'PARENT' && childId
      ? `/courses/?child_id=${childId}`
      : '/courses/'
  const { data, error, isLoading, refetch } = useApi<PaginatedResponse<Course>>(coursesUrl)
  const courses = data?.results ?? []

  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Courses"
        description="Browse and manage your enrolled courses."
        action={
          <div className="flex items-center gap-2">
            <ChildSelector />
            {canCreate && <CreateCourseDialog onCreated={refetch} />}
          </div>
        }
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
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="mt-3 h-10 w-full" />
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-8" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !error && courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description={
            canCreate
              ? 'Create your first course to get started.'
              : 'No courses are available at this time.'
          }
        />
      ) : !error ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const gradeLabel = getGradeLabel(course.grade_level)
            return (
              <Link key={course.id} href={`/courses/${course.id}${childId ? `?child=${childId}` : ''}`}>
                <Card className="group cursor-pointer transition-all duration-200 hover:border-teal/20 hover:shadow-md hover:shadow-teal/5">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-teal/10">
                        <BookOpen className="size-5 text-teal" />
                      </div>
                      <Badge
                        variant="secondary"
                        className={gradeColors[gradeLabel] || 'bg-muted text-muted-foreground'}
                      >
                        {gradeLabel}
                      </Badge>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading text-base font-semibold group-hover:text-teal transition-colors">
                          {course.title}
                        </h3>
                        {!course.is_active && (
                          <Badge variant="secondary" className="bg-muted text-xs text-muted-foreground">
                            Inactive
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {course.code}
                      </p>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                      {course.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <span className="text-xs text-muted-foreground">
                        {course.teacher_name}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <UsersIcon className="size-3" />
                        {course.enrolled_count}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
