'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FileText, ChevronDown, ChevronRight, Clock, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { useApi } from '@/hooks/use-api'
import { CreateAssignmentDialog } from './create-assignment-dialog'
import { SubmissionsPanel } from './submissions-panel'
import { SubmitDialog } from './submit-dialog'
import type { Assignment, UserRole } from '@/lib/types'

function dueBadge(dueDate: string): { label: string; className: string } {
  const now = new Date()
  const due = new Date(dueDate)
  const diffMs = due.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (diffMs < 0) return { label: 'Overdue', className: 'bg-red-500/10 text-red-600' }
  if (diffDays <= 3) return { label: `Due in ${diffDays}d`, className: 'bg-amber-500/10 text-amber-600' }
  return { label: formatDueDate(dueDate), className: 'bg-muted text-muted-foreground' }
}

function formatDueDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

interface AssignmentListProps {
  courseId: string | number
  role: UserRole
  userId: number
}

export function AssignmentList({ courseId, role }: AssignmentListProps) {
  const searchParams = useSearchParams()
  const childId = searchParams.get('child')
  const assignmentsUrl =
    role === 'PARENT' && childId
      ? `/courses/${courseId}/assignments/?child_id=${childId}`
      : `/courses/${courseId}/assignments/`
  const { data, isLoading, error, refetch } = useApi<Assignment[]>(assignmentsUrl)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const isTeacherOrAdmin = role === 'TEACHER' || role === 'ADMIN'
  const assignments = data ?? []

  if (isLoading) {
    return (
      <div className="space-y-3">
        {isTeacherOrAdmin && (
          <div className="flex justify-end">
            <Skeleton className="h-8 w-40" />
          </div>
        )}
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="ml-auto h-5 w-20 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        Failed to load assignments.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {isTeacherOrAdmin && (
        <div className="flex justify-end">
          <CreateAssignmentDialog courseId={courseId} onCreated={refetch} />
        </div>
      )}

      {assignments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No assignments yet"
          description={
            isTeacherOrAdmin
              ? 'Create your first assignment to get started.'
              : 'No assignments have been posted for this course yet.'
          }
        />
      ) : (
        <div className="space-y-2">
          {assignments.map((assignment) => {
            const badge = dueBadge(assignment.due_date)
            const isExpanded = expandedId === assignment.id

            return (
              <Card key={assignment.id} className="overflow-hidden">
                <CardContent className="p-0">
                  {/* Assignment row */}
                  <div
                    className={`flex items-center gap-3 p-4 ${
                      isTeacherOrAdmin ? 'cursor-pointer transition-colors hover:bg-muted/30' : ''
                    }`}
                    onClick={isTeacherOrAdmin ? () => setExpandedId(isExpanded ? null : assignment.id) : undefined}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal/10">
                      <FileText className="size-4 text-teal" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{assignment.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {formatDueDate(assignment.due_date)}
                        <span>&middot;</span>
                        <span>Max {assignment.max_score} pts</span>
                        {isTeacherOrAdmin && (
                          <>
                            <span>&middot;</span>
                            <span>{assignment.submission_count} submitted</span>
                          </>
                        )}
                      </div>
                    </div>

                    <Badge variant="secondary" className={badge.className}>
                      {badge.label}
                    </Badge>

                    {/* Parent: child submission status */}
                    {role === 'PARENT' && assignment.child_submission_status && (
                      <div className="flex items-center gap-1.5">
                        {assignment.child_submission_status.map((cs) => (
                          <Badge
                            key={cs.student_id}
                            variant="secondary"
                            className={
                              cs.score !== null
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : cs.submitted_at
                                  ? 'bg-blue-500/10 text-blue-600'
                                  : 'bg-muted text-muted-foreground'
                            }
                          >
                            {cs.score !== null
                              ? `${cs.student_name.split(' ')[0]}: ${cs.score}/${assignment.max_score}`
                              : cs.submitted_at
                                ? `${cs.student_name.split(' ')[0]}: Submitted`
                                : `${cs.student_name.split(' ')[0]}: Pending`}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Student: submit button */}
                    {role === 'STUDENT' && (
                      <SubmitDialog
                        assignmentId={assignment.id}
                        assignmentTitle={assignment.title}
                        onSubmitted={refetch}
                      />
                    )}

                    {/* Teacher: expand chevron */}
                    {isTeacherOrAdmin && (
                      isExpanded
                        ? <ChevronDown className="size-4 text-muted-foreground" />
                        : <ChevronRight className="size-4 text-muted-foreground" />
                    )}
                  </div>

                  {/* Expanded: submissions panel for teachers */}
                  {isTeacherOrAdmin && isExpanded && (
                    <div className="px-4 pb-4">
                      <SubmissionsPanel
                        assignmentId={assignment.id}
                        maxScore={assignment.max_score}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
