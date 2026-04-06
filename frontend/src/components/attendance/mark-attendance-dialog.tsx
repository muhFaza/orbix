'use client'

import { useState, useMemo } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { useApi, useMutation } from '@/hooks/use-api'
import { getInitials } from '@/lib/utils'
import type { CourseStudent, AttendanceSessionFull } from '@/lib/types'

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'

const STATUS_OPTIONS: { key: AttendanceStatus; label: string; short: string; className: string; activeClassName: string }[] = [
  { key: 'PRESENT', label: 'Present', short: 'P', className: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50', activeClassName: 'bg-emerald-500 border-emerald-500 text-white hover:bg-emerald-600' },
  { key: 'ABSENT', label: 'Absent', short: 'A', className: 'border-red-200 text-red-700 hover:bg-red-50', activeClassName: 'bg-red-500 border-red-500 text-white hover:bg-red-600' },
  { key: 'LATE', label: 'Late', short: 'L', className: 'border-amber-200 text-amber-700 hover:bg-amber-50', activeClassName: 'bg-amber-500 border-amber-500 text-white hover:bg-amber-600' },
  { key: 'EXCUSED', label: 'Excused', short: 'E', className: 'border-sky-200 text-sky-700 hover:bg-sky-50', activeClassName: 'bg-sky-500 border-sky-500 text-white hover:bg-sky-600' },
]

interface MarkAttendanceDialogProps {
  courseId: string | number
  onCreated: () => void
  existingDates?: Set<string>
}

export function MarkAttendanceDialog({ courseId, onCreated, existingDates }: MarkAttendanceDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger
        render={
          <Button className="gap-1.5 bg-teal text-white hover:bg-teal-dark" />
        }
      >
        <ClipboardCheck className="size-4" />
        Mark Attendance
      </DialogTrigger>
      {open && (
        <MarkAttendanceDialogContent courseId={courseId} onCreated={onCreated} onClose={() => setOpen(false)} existingDates={existingDates} />
      )}
    </Dialog>
  )
}

/* Inner content — only mounts when dialog is open, so useApi fires on open */
function MarkAttendanceDialogContent({
  courseId,
  onCreated,
  onClose,
  existingDates,
}: {
  courseId: string | number
  onCreated: () => void
  onClose: () => void
  existingDates?: Set<string>
}) {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [statuses, setStatuses] = useState<Record<number, AttendanceStatus>>({})

  const { data: studentsData, isLoading: studentsLoading } = useApi<CourseStudent[]>(`/courses/${courseId}/students/`)
  const { mutate, isLoading: submitting, error } = useMutation<AttendanceSessionFull>('post')

  const students = useMemo(() => studentsData ?? [], [studentsData])

  const getStatus = (studentId: number): AttendanceStatus => statuses[studentId] ?? 'PRESENT'

  const toggleStatus = (studentId: number, status: AttendanceStatus) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }))
  }

  const setAllStatus = (status: AttendanceStatus) => {
    const bulk: Record<number, AttendanceStatus> = {}
    students.forEach((s) => { bulk[s.student] = status })
    setStatuses(bulk)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const records = students.map((s) => ({
      student: s.student,
      status: getStatus(s.student),
    }))
    try {
      await mutate(`/courses/${courseId}/attendance/`, { date, records })
      onClose()
      onCreated()
    } catch {
      // error handled by useMutation
    }
  }

  const presentCount = students.filter((s) => getStatus(s.student) === 'PRESENT' || getStatus(s.student) === 'LATE').length

  return (
    <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
      <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Mark Attendance</DialogTitle>
          <DialogDescription>
            Record attendance for {students.length} students.
            {students.length > 0 && ` ${presentCount}/${students.length} present.`}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4 overflow-hidden flex flex-col">
          {/* Date picker */}
          <div className="space-y-2">
            <Label htmlFor="attendance-date">Date</Label>
            <Input
              id="attendance-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            {existingDates?.has(date) && (
              <p className="text-xs text-amber-600">
                A session for this date already exists. Submitting will replace it.
              </p>
            )}
          </div>

          {/* Bulk actions */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Set all:</span>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAllStatus(opt.key)}
                className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${opt.className}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Student grid */}
          <div className="min-h-0 flex-1 overflow-y-auto -mx-4 px-4">
            {studentsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Skeleton className="size-8 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                    <div className="ml-auto flex gap-1">
                      {Array.from({ length: 4 }).map((__, j) => (
                        <Skeleton key={j} className="size-8 rounded-md" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : students.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No students enrolled in this course.
              </p>
            ) : (
              <div className="space-y-1">
                {students.map((student) => {
                  const current = getStatus(student.student)
                  return (
                    <div
                      key={student.student}
                      className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/30"
                    >
                      <Avatar className="size-7">
                        <AvatarFallback className="bg-muted text-[10px] font-medium">
                          {getInitials(student.student_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {student.student_name}
                      </span>
                      <div className="flex gap-1">
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => toggleStatus(student.student, opt.key)}
                            title={opt.label}
                            className={`flex size-8 items-center justify-center rounded-md border text-xs font-bold transition-all ${
                              current === opt.key ? opt.activeClassName : opt.className
                            }`}
                          >
                            {opt.short}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter className="mt-4">
          <DialogClose
            render={<Button variant="outline" type="button" />}
          >
            Cancel
          </DialogClose>
          <Button
            type="submit"
            className="bg-teal text-white hover:bg-teal-dark"
            disabled={submitting || students.length === 0}
          >
            {submitting ? 'Saving...' : 'Save Attendance'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
