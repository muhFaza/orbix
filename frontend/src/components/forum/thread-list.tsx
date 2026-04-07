'use client'

import { useState } from 'react'
import { MessageSquare, Pin, ChevronDown, ChevronRight, Send, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { useApi, useMutation } from '@/hooks/use-api'
import { getInitials, formatRelativeTime } from '@/lib/utils'
import { CreateThreadDialog } from './create-thread-dialog'
import type { Thread, Reply, UserRole } from '@/lib/types'

interface ThreadListProps {
  courseId: string | number
  role: UserRole
  userId: number
}

export function ThreadList({ courseId, role }: ThreadListProps) {
  const { data, isLoading, error, refetch } = useApi<Thread[]>(
    `/courses/${courseId}/threads/`
  )
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const isTeacherOrAdmin = role === 'TEACHER' || role === 'ADMIN'
  const threads = data ?? []
  const pinned = threads.filter((t) => t.is_pinned)
  const unpinned = threads.filter((t) => !t.is_pinned)
  const sorted = [...pinned, ...unpinned]

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Skeleton className="h-8 w-32" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="space-y-2">
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-4 w-full" />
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
        Failed to load forum threads.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {role !== 'PARENT' && (
        <div className="flex justify-end">
          <CreateThreadDialog courseId={courseId} isTeacherOrAdmin={isTeacherOrAdmin} onCreated={refetch} />
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No threads yet"
          description="Start a discussion by creating the first thread."
        />
      ) : (
        <div className="space-y-2">
          {sorted.map((thread) => {
            const isExpanded = expandedId === thread.id
            return (
              <Card
                key={thread.id}
                className={`overflow-hidden ${thread.is_pinned ? 'border-l-2 border-l-teal' : ''}`}
              >
                <CardContent className="p-0">
                  {/* Thread header — clickable */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : thread.id)}
                    className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/30"
                  >
                    <Avatar className="mt-0.5 size-8 shrink-0">
                      <AvatarFallback className="bg-teal/10 text-xs font-medium text-teal">
                        {getInitials(thread.author_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">{thread.title}</h3>
                        {thread.is_pinned && (
                          <Badge variant="secondary" className="bg-teal/10 text-teal">
                            <Pin className="mr-0.5 size-2.5" />
                            Pinned
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {thread.author_name} &middot; {formatRelativeTime(thread.created_at)}
                      </p>
                      {!isExpanded && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                          {thread.body}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="secondary" className="bg-muted text-muted-foreground">
                        <MessageSquare className="mr-0.5 size-2.5" />
                        {thread.reply_count ?? 0}
                      </Badge>
                      {isExpanded ? (
                        <ChevronDown className="size-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="size-4 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {/* Expanded: full body + replies */}
                  {isExpanded && (
                    <div className="border-t">
                      {/* Full thread body */}
                      <div className="bg-muted/10 px-4 py-3 pl-[60px]">
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">
                          {thread.body}
                        </p>
                      </div>

                      {/* Replies section */}
                      <ThreadReplies threadId={thread.id} onReplyAdded={refetch} />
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

/* ---------- Replies for a single thread ---------- */

function ThreadReplies({ threadId, onReplyAdded }: { threadId: number; onReplyAdded: () => void }) {
  const { data, isLoading, error, refetch } = useApi<Reply[]>(`/threads/${threadId}/replies/`)
  const [replyBody, setReplyBody] = useState('')
  const { mutate, isLoading: submitting, error: replyError } = useMutation<Reply>('post')

  const replies = data ?? []

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyBody.trim()) return
    try {
      await mutate(`/threads/${threadId}/replies/`, { body: replyBody })
      setReplyBody('')
      refetch()
      onReplyAdded()
    } catch {
      // error handled by useMutation
    }
  }

  return (
    <div className="bg-muted/20">
      {/* Replies list */}
      <div className="px-4 py-2 pl-[60px]">
        {isLoading ? (
          <div className="space-y-3 py-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex items-start gap-2">
                <Skeleton className="size-6 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="py-2 text-sm text-destructive">Failed to load replies.</p>
        ) : replies.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">No replies yet. Be the first to respond.</p>
        ) : (
          <div className="space-y-3 py-2">
            {replies.map((reply) => (
              <div key={reply.id} className="flex items-start gap-2.5">
                <Avatar className="mt-0.5 size-6 shrink-0">
                  <AvatarFallback className="bg-muted text-[9px] font-medium">
                    {getInitials(reply.author_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-xs">
                    <span className="font-medium">{reply.author_name}</span>
                    <span className="ml-1.5 text-muted-foreground">{formatRelativeTime(reply.created_at)}</span>
                  </p>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {reply.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reply form */}
      <form onSubmit={handleSubmitReply} className="border-t px-4 py-3 pl-[60px]">
        <div className="flex gap-2">
          <textarea
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Write a reply..."
            rows={1}
            className="flex min-h-[36px] flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                if (replyBody.trim() && !submitting) handleSubmitReply(e)
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="shrink-0 bg-teal text-white hover:bg-teal-dark"
            disabled={submitting || !replyBody.trim()}
          >
            <Send className="size-4" />
          </Button>
        </div>
        {replyError && (
          <p className="mt-1 text-xs text-destructive">{replyError}</p>
        )}
      </form>
    </div>
  )
}
