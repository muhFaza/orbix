'use client'

import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { ChevronDown, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/use-auth'
import { useApi } from '@/hooks/use-api'
import type { ParentChild } from '@/lib/types'

export function ChildSelector({ className }: { className?: string }) {
  const { role } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const selectedChildId = searchParams.get('child') || ''

  const { data: children } = useApi<ParentChild[]>(
    role === 'PARENT' ? '/users/me/children/' : ''
  )

  if (role !== 'PARENT' || !children || children.length === 0) return null

  const selectedChild = children.find((c) => String(c.id) === selectedChildId)
  const label = selectedChild
    ? `${selectedChild.first_name} ${selectedChild.last_name}`
    : 'All Children'

  const handleSelect = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === '') {
      params.delete('child')
    } else {
      params.set('child', value)
    }
    const query = params.toString()
    router.replace(`${pathname}${query ? `?${query}` : ''}`)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="sm" className={className} />}
      >
        <Users className="mr-2 size-4" />
        {label}
        <ChevronDown className="ml-2 size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={selectedChildId} onValueChange={handleSelect}>
          <DropdownMenuRadioItem value="">All Children</DropdownMenuRadioItem>
          {children.map((child) => (
            <DropdownMenuRadioItem key={child.id} value={String(child.id)}>
              {child.first_name} {child.last_name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
