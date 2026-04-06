'use client'

import { use, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { BookOpen, Users as UsersIcon, Calendar, GraduationCap, AlertCircle } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { useApi } from '@/hooks/use-api'
import { useAuth } from '@/hooks/use-auth'
import { MarkAttendanceDialog } from '@/components/attendance/mark-attendance-dialog'
import { SessionList } from '@/components/attendance/session-list'
import { AttendanceSummaryTable } from '@/components/attendance/summary-table'
import { getInitials } from '@/lib/utils'
import { STATUS_BADGE } from '@/lib/constants'
import type { Course, CourseStudent, AttendanceSessionFull } from '@/lib/types'

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'overview'
  const { user, role } = useAuth()
  const isTeacherOrAdmin = role === 'TEACHER' || role === 'ADMIN'

  const { data: course, error: courseError, isLoading: courseLoading } = useApi<Course>(`/courses/${id}/`)
  const [refreshKey, setRefreshKey] = useState(0)
  const { data: sessions, error: sessionsError, isLoading: sessionsLoading, refetch: refetchSessions } = useApi<AttendanceSessionFull[]>(`/courses/${id}/attendance/`)

  const handleAttendanceCreated = useCallback(() => {
    refetchSessions()
    setRefreshKey((k) => k + 1)
  }, [refetchSessions])

  if (courseLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Skeleton className="size-14 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
        <div className="flex gap-6">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-px w-full" />
        <div className="grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (courseError || !course) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        Failed to load course details. Please try refreshing.
      </div>
    )
  }

  const gradeLabel = course.grade_level.toLowerCase().startsWith('grade')
    ? course.grade_level
    : course.grade_level
      ? `Grade ${course.grade_level}`
      : 'N/A'

  return (
    <div className="stagger-children space-y-6">
      {/* Course header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-teal/10">
            <BookOpen className="size-7 text-teal" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-2xl font-bold tracking-tight">
                {course.title}
              </h2>
              {course.is_active && (
                <Badge className="bg-emerald-500/10 text-emerald-600">Active</Badge>
              )}
            </div>
            <p className="mt-0.5 font-mono text-sm text-muted-foreground">
              {course.code}
            </p>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {course.description}
            </p>
          </div>
        </div>
      </div>

      {/* Course metadata */}
      <div className="flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <GraduationCap className="size-4" />
          <span>{gradeLabel}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="size-4" />
          <span>{course.academic_year || '—'}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <UsersIcon className="size-4" />
          <span>{course.enrolled_count} students</span>
        </div>
      </div>

      <Separator />

      {/* Tabs */}
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="forum">Forum</TabsTrigger>
        </TabsList>

        {/* Overview tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Teacher info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Instructor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarFallback className="bg-teal/10 text-sm font-medium text-teal">
                      {getInitials(course.teacher_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {course.teacher_name}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  This Week
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg. Attendance</span>
                  <span className="text-sm font-semibold">&mdash;</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Assignments Due</span>
                  <span className="text-sm font-semibold">&mdash;</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Forum Posts</span>
                  <span className="text-sm font-semibold">&mdash;</span>
                </div>
              </CardContent>
            </Card>

            {/* Course ID */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Course Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Course ID</span>
                  <span className="font-mono text-sm">{id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Grade Level</span>
                  <span className="text-sm font-semibold">{gradeLabel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Year</span>
                  <span className="text-sm font-semibold">{course.academic_year || '—'}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enrolled students — only rendered for teacher/admin (CRITICAL 7) */}
          {isTeacherOrAdmin && <EnrolledStudentsCard courseId={id} />}
        </TabsContent>

        {/* Attendance tab (CRITICAL 1: three-way role branching) */}
        <TabsContent value="attendance" className="mt-6 space-y-6">
          {role === 'STUDENT' ? (
            <StudentAttendanceView sessions={sessions} isLoading={sessionsLoading} error={sessionsError} userId={user?.id ?? 0} />
          ) : role === 'PARENT' ? (
            <AttendanceSummaryTable courseId={id} refreshKey={refreshKey} />
          ) : (
            <>
              <div className="flex justify-end">
                <MarkAttendanceDialog courseId={id} onCreated={handleAttendanceCreated} existingDates={new Set(sessions?.map(s => s.date) ?? [])} />
              </div>
              <AttendanceSummaryTable courseId={id} refreshKey={refreshKey} />
              <div>
                <h3 className="mb-3 font-heading text-base font-semibold">Session History</h3>
                <SessionList sessions={sessions} isLoading={sessionsLoading} error={sessionsError} />
              </div>
            </>
          )}
        </TabsContent>

        {/* Assignments tab - placeholder */}
        <TabsContent value="assignments" className="mt-6">
          <EmptyState
            icon={BookOpen}
            title="Course assignments"
            description="Assignments, submissions, and grades for this course will be managed here."
          />
        </TabsContent>

        {/* Forum tab - placeholder */}
        <TabsContent value="forum" className="mt-6">
          <EmptyState
            icon={BookOpen}
            title="Course forum"
            description="Discussion threads and replies for this course will appear here."
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

/* ---------- Enrolled students card (CRITICAL 7: isolated fetch) ---------- */

function EnrolledStudentsCard({ courseId }: { courseId: string }) {
  const { data: students, error: studentsError, isLoading: studentsLoading } = useApi<CourseStudent[]>(`/courses/${courseId}/students/`)
  const studentList = students ?? []

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-heading text-base font-semibold">
            Enrolled Students
          </CardTitle>
          <Badge variant="secondary">{studentList.length}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {studentsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                <Skeleton className="size-8 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
            ))}
          </div>
        ) : studentsError ? (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            Failed to load students.
          </div>
        ) : studentList.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No students enrolled yet.
          </p>
        ) : (
          <div className="space-y-1">
            {studentList.map((student) => (
              <div
                key={student.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-muted text-xs font-medium">
                    {getInitials(student.student_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {student.student_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {student.student_email}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  Enrolled {new Date(student.enrolled_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/* ---------- Student's own attendance view ---------- */

function StudentAttendanceView({
  sessions,
  isLoading,
  error,
  userId,
}: {
  sessions: AttendanceSessionFull[] | null
  isLoading: boolean
  error: string | null
  userId: number
}) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="ml-auto h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-sm text-destructive">Failed to load attendance records.</p>
  }

  const records = (sessions ?? [])
    .map((s) => {
      const record = s.records.find((r) => r.student === userId)
      return record ? { sessionId: s.id, date: s.date, status: record.status } : null
    })
    .filter((r): r is { sessionId: number; date: string; status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' } => r !== null)

  if (records.length === 0) {
    return (
      <EmptyState
        icon={UsersIcon}
        title="No attendance records"
        description="Your attendance records for this course will appear here."
      />
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-base font-semibold">Your Attendance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {records.map((r) => (
            <div
              key={r.sessionId}
              className="flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-muted/50"
            >
              <span className="text-sm">
                {new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <Badge variant="secondary" className={STATUS_BADGE[r.status] ?? ''}>
                {r.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
