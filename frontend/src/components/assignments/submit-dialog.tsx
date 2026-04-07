'use client'

import { useState, useRef } from 'react'
import { Upload, X, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import api from '@/lib/api'
import type { Submission } from '@/lib/types'

interface SubmitDialogProps {
  assignmentId: number
  assignmentTitle: string
  onSubmitted: () => void
}

const ALLOWED_TYPES = '.pdf,.doc,.docx,.txt,.zip,.png,.jpg,.jpeg'
const MAX_SIZE = 10 * 1024 * 1024

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function SubmitDialog({ assignmentId, assignmentTitle, onSubmitted }: SubmitDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button size="sm" className="gap-1.5 bg-teal text-white hover:bg-teal-dark" />}
      >
        <Upload className="size-3.5" />
        Submit
      </DialogTrigger>
      {open && (
        <SubmitDialogContent
          assignmentId={assignmentId}
          assignmentTitle={assignmentTitle}
          onSubmitted={onSubmitted}
          onClose={() => setOpen(false)}
        />
      )}
    </Dialog>
  )
}

function SubmitDialogContent({
  assignmentId,
  assignmentTitle,
  onSubmitted,
  onClose,
}: SubmitDialogProps & { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null
    setError(null)
    if (selected && selected.size > MAX_SIZE) {
      setError('File size exceeds 10 MB limit.')
      setFile(null)
      return
    }
    setFile(selected)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return

    setIsLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      await api.post<Submission>(`/assignments/${assignmentId}/submit/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onClose()
      onSubmitted()
    } catch (err: unknown) {
      let message = 'Failed to submit assignment.'
      if (err && typeof err === 'object' && 'response' in err) {
        const resp = (err as { response?: { data?: Record<string, unknown> } }).response
        if (typeof resp?.data?.detail === 'string') {
          message = resp.data.detail
        }
      }
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle>Submit Assignment</DialogTitle>
          <DialogDescription>
            Upload your work for &ldquo;{assignmentTitle}&rdquo;.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {file ? (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal/10">
                <FileText className="size-4 text-teal" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = '' }}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="submission-file"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/20 px-4 py-8 text-center transition-colors hover:border-teal/30 hover:bg-muted/40"
            >
              <Upload className="size-6 text-muted-foreground" />
              <p className="text-sm font-medium text-muted-foreground">
                Click to choose a file
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, DOC, DOCX, TXT, ZIP, PNG, JPG &middot; Max 10 MB
              </p>
            </label>
          )}
          <input
            ref={inputRef}
            id="submission-file"
            type="file"
            accept={ALLOWED_TYPES}
            onChange={handleFileChange}
            className="hidden"
          />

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
            disabled={isLoading || !file}
          >
            {isLoading ? 'Uploading...' : 'Submit'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
