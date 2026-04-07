'use client'

import { Settings, AlertCircle } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { useAuth } from '@/hooks/use-auth'

export default function SettingsPage() {
  const { role } = useAuth()

  if (role && role !== 'ADMIN') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        You don&apos;t have permission to access this page.
      </div>
    )
  }

  return (
    <div className="stagger-children space-y-6">
      <PageHeader
        title="Settings"
        description="Configure your school&apos;s LMS preferences and branding."
      />
      <EmptyState
        icon={Settings}
        title="Coming soon"
        description="School configuration including branding, academic year settings, notification preferences, and tenant management will be available here."
      />
    </div>
  )
}
