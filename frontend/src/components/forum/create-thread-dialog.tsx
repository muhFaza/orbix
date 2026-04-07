'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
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
import type { Thread } from '@/lib/types'

interface CreateThreadDialogProps {
  courseId: string | number
  isTeacherOrAdmin: boolean
  onCreated: () => void
}

export function CreateThreadDialog({ courseId, isTeacherOrAdmin, onCreated }: CreateThreadDialogProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [isPinned, setIsPinned] = useState(false)

  const { mutate, isLoading, error } = useMutation<Thread>('post')

  const resetForm = () => {
    setTitle('')
    setBody('')
    setIsPinned(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await mutate(`/courses/${courseId}/threads/`, {
        title,
        body,
        is_pinned: isTeacherOrAdmin ? isPinned : false,
      })
      setOpen(false)
      resetForm()
      onCreated()
    } catch {
      // error handled by useMutation
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) resetForm()
      }}
    >
      <DialogTrigger
        render={<Button className="gap-1.5 bg-teal text-white hover:bg-teal-dark" />}
      >
        <Plus className="size-4" />
        New Thread
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>New Thread</DialogTitle>
            <DialogDescription>
              Start a new discussion in this course.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="thread-title">Title *</Label>
              <Input
                id="thread-title"
                placeholder="e.g. How to solve quadratic equations?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thread-body">Body *</Label>
              <textarea
                id="thread-body"
                rows={4}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe your question or topic..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>

            {isTeacherOrAdmin && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="size-4 rounded border-input accent-teal"
                />
                Pin this thread to the top
              </label>
            )}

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
              disabled={isLoading || !title || !body}
            >
              {isLoading ? 'Posting...' : 'Post Thread'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
