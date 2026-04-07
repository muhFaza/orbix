'use client'

import { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { useMutation } from '@/hooks/use-api'
import type { Submission } from '@/lib/types'

interface GradeDialogProps {
  assignmentId: number
  submission: Submission
  maxScore: number
  onGraded: () => void
}

export function GradeDialog({ assignmentId, submission, maxScore, onGraded }: GradeDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant={submission.score !== null ? 'outline' : 'default'}
            className={submission.score !== null ? 'gap-1' : 'gap-1 bg-teal text-white hover:bg-teal-dark'}
          />
        }
      >
        <CheckCircle className="size-3.5" />
        {submission.score !== null ? 'Edit Grade' : 'Grade'}
      </DialogTrigger>
      {open && (
        <GradeDialogContent
          assignmentId={assignmentId}
          submission={submission}
          maxScore={maxScore}
          onGraded={onGraded}
          onClose={() => setOpen(false)}
        />
      )}
    </Dialog>
  )
}

function GradeDialogContent({
  assignmentId,
  submission,
  maxScore,
  onGraded,
  onClose,
}: GradeDialogProps & { onClose: () => void }) {
  const [score, setScore] = useState(submission.score !== null ? String(submission.score) : '')
  const [feedback, setFeedback] = useState(submission.feedback || '')
  const { mutate, isLoading, error } = useMutation<Submission>('patch')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await mutate(`/assignments/${assignmentId}/submissions/${submission.id}/`, {
        score: Number(score),
        feedback,
      })
      onClose()
      onGraded()
    } catch {
      // error handled by useMutation
    }
  }

  return (
    <DialogContent className="sm:max-w-sm">
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle>Grade Submission</DialogTitle>
          <DialogDescription>
            {submission.student_name}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="grade-score">Score (max {maxScore}) *</Label>
            <Input
              id="grade-score"
              type="number"
              min="0"
              max={maxScore}
              step="0.01"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="grade-feedback">Feedback</Label>
            <textarea
              id="grade-feedback"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Optional feedback for the student..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter className="mt-4">
          <DialogClose render={<Button variant="outline" type="button" />}>
            Cancel
          </DialogClose>
          <Button
            type="submit"
            className="bg-teal text-white hover:bg-teal-dark"
            disabled={isLoading || !score}
          >
            {isLoading ? 'Saving...' : 'Save Grade'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
