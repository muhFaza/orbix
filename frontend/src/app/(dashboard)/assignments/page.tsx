'use client'

import { FileText } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

export default function AssignmentsPage() {
  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Assignments"
        description="View, create, and manage assignments and submissions."
      />
      <EmptyState
        icon={FileText}
        title="Coming soon"
        description="Assignment creation, file submissions, grading, and feedback tools will be available here."
      />
    </div>
  )
}
