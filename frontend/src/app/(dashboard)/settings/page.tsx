'use client'

import { Settings } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

export default function SettingsPage() {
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
