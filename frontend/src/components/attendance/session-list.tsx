'use client'

import { useState } from 'react'
import { Calendar, ChevronDown, ChevronRight, ClipboardCheck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { getInitials } from '@/lib/utils'
import { STATUS_BADGE } from '@/lib/constants'
import type { AttendanceSessionFull } from '@/lib/types'

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

interface SessionListProps {
  sessions: AttendanceSessionFull[] | null
  isLoading: boolean
  error: string | null
}

export function SessionList({ sessions, isLoading, error }: SessionListProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  const toggle = (id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-lg" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <p className="text-sm text-destructive">Failed to load attendance sessions.</p>
    )
  }

  if (!sessions || sessions.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No attendance sessions"
        description="No attendance sessions have been recorded for this course yet."
      />
    )
  }

  return (
    <div className="space-y-2">
      {sessions.map((session) => {
        const isOpen = expanded.has(session.id)
        const total = session.records.length
        const presentCount = session.records.filter(
          (r) => r.status === 'PRESENT' || r.status === 'LATE'
        ).length

        return (
          <Card key={session.id} className="overflow-hidden">
            <button
              type="button"
              onClick={() => toggle(session.id)}
              className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/30"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal/10">
                <Calendar className="size-4 text-teal" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{formatDate(session.date)}</p>
                <p className="text-xs text-muted-foreground">
                  {presentCount}/{total} present
                  {session.created_by_name && ` \u00b7 by ${session.created_by_name}`}
                </p>
              </div>
              <Badge variant="secondary" className="mr-2">
                {Math.round((presentCount / Math.max(total, 1)) * 100)}%
              </Badge>
              {isOpen ? (
                <ChevronDown className="size-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="size-4 text-muted-foreground" />
              )}
            </button>
            {isOpen && (
              <div className="border-t px-4 pb-3 pt-2">
                <div className="space-y-1">
                  {session.records.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center gap-3 rounded-md px-2 py-1.5"
                    >
                      <Avatar className="size-6">
                        <AvatarFallback className="bg-muted text-[9px] font-medium">
                          {getInitials(record.student_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {record.student_name}
                      </span>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] ${STATUS_BADGE[record.status] ?? ''}`}
                      >
                        {record.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}
