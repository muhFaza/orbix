'use client'

import { useEffect } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/shared/empty-state'
import { useApi } from '@/hooks/use-api'
import type { AttendanceSummaryEntry } from '@/lib/types'

function rateColor(rate: number): string {
  if (rate >= 90) return 'bg-emerald-500/10 text-emerald-600'
  if (rate >= 75) return 'bg-amber-500/10 text-amber-600'
  return 'bg-red-500/10 text-red-600'
}

interface AttendanceSummaryTableProps {
  courseId: string | number
  refreshKey?: number
}

export function AttendanceSummaryTable({ courseId, refreshKey }: AttendanceSummaryTableProps) {
  const { data, isLoading, error, refetch } = useApi<AttendanceSummaryEntry[]>(
    `/courses/${courseId}/attendance/summary/`
  )

  useEffect(() => {
    if (refreshKey && refreshKey > 0) refetch()
  }, [refreshKey, refetch])

  const entries = data ? [...data].sort((a, b) => a.student_name.localeCompare(b.student_name)) : []

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-base font-semibold">
          Attendance Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 py-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="ml-auto h-4 w-8" />
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">Failed to load attendance summary.</p>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No attendance data"
            description="Mark attendance to see student summaries here."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="text-center">Sessions</TableHead>
                <TableHead className="text-center">Present</TableHead>
                <TableHead className="text-center">Absent</TableHead>
                <TableHead className="text-center">Late</TableHead>
                <TableHead className="text-center">Excused</TableHead>
                <TableHead className="text-right">Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.student_id}>
                  <TableCell className="font-medium">{entry.student_name}</TableCell>
                  <TableCell className="text-center text-muted-foreground">{entry.total_sessions}</TableCell>
                  <TableCell className="text-center text-emerald-600">{entry.present}</TableCell>
                  <TableCell className="text-center text-red-600">{entry.absent}</TableCell>
                  <TableCell className="text-center text-amber-600">{entry.late}</TableCell>
                  <TableCell className="text-center text-sky-600">{entry.excused}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary" className={rateColor(entry.attendance_rate)}>
                      {entry.attendance_rate}%
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
