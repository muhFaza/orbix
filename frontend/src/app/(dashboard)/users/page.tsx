'use client'

import { Users } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

export default function UsersPage() {
  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Users"
        description="Manage students, teachers, parents, and administrators."
      />
      <EmptyState
        icon={Users}
        title="Coming soon"
        description="User management with role assignments, bulk imports, and account administration will be available here."
      />
    </div>
  )
}
