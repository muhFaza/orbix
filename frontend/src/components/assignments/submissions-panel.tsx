'use client'

import { Download, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useApi } from '@/hooks/use-api'
import { getInitials } from '@/lib/utils'
import { GradeDialog } from './grade-dialog'
import type { Submission } from '@/lib/types'

function scoreColor(score: number, max: number): string {
  const pct = max > 0 ? (score / max) * 100 : 0
  if (pct >= 80) return 'bg-emerald-500/10 text-emerald-600'
  if (pct >= 60) return 'bg-amber-500/10 text-amber-600'
  return 'bg-red-500/10 text-red-600'
}

interface SubmissionsPanelProps {
  assignmentId: number
  maxScore: number
}

export function SubmissionsPanel({ assignmentId, maxScore }: SubmissionsPanelProps) {
  const { data, isLoading, error, refetch } = useApi<Submission[]>(
    `/assignments/${assignmentId}/submissions/`
  )

  const submissions = data ?? []
  const gradedCount = submissions.filter((s) => s.score !== null).length

  if (isLoading) {
    return (
      <div className="space-y-2 border-t border-border pt-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-2 py-2">
            <Skeleton className="size-7 rounded-full" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="ml-auto h-4 w-16" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <p className="border-t border-border pt-3 text-sm text-destructive">
        Failed to load submissions.
      </p>
    )
  }

  if (submissions.length === 0) {
    return (
      <p className="border-t border-border py-4 text-center text-sm text-muted-foreground">
        No submissions yet.
      </p>
    )
  }

  return (
    <div className="border-t border-border pt-3">
      <p className="mb-3 text-xs font-medium text-muted-foreground">
        {submissions.length} submitted &middot; {gradedCount} graded
      </p>
      <div className="space-y-1">
        {submissions.map((sub) => (
          <div
            key={sub.id}
            className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/30"
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-muted text-[10px] font-medium">
                {getInitials(sub.student_name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{sub.student_name}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(sub.submitted_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <a
              href={sub.file}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Download file"
            >
              <Download className="size-3" />
              File
            </a>
            {sub.score !== null ? (
              <Badge variant="secondary" className={scoreColor(Number(sub.score), maxScore)}>
                {sub.score}/{maxScore}
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-muted text-muted-foreground">
                Ungraded
              </Badge>
            )}
            <GradeDialog
              assignmentId={sub.assignment}
              submission={sub}
              maxScore={maxScore}
              onGraded={refetch}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
