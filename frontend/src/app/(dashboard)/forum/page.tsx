'use client'

import { MessageSquare } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

export default function ForumPage() {
  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Forum"
        description="Participate in course discussions and ask questions."
      />
      <EmptyState
        icon={MessageSquare}
        title="Coming soon"
        description="Discussion forums with threads, replies, pinned posts, and course-specific channels will be available here."
      />
    </div>
  )
}
