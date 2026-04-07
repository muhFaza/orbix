'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItemProps {
  href: string
  label: string
  icon: LucideIcon
  collapsed?: boolean
}

export function NavItem({ href, label, icon: Icon, collapsed }: NavItemProps) {
  const pathname = usePathname()
  const isActive = href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
        collapsed && 'justify-center px-2',
        isActive
          ? 'bg-teal/15 text-white'
          : 'text-slate-400 hover:bg-sidebar-hover hover:text-slate-200'
      )}
    >
      <Icon
        className={cn(
          'shrink-0 transition-colors duration-200',
          collapsed ? 'size-5' : 'size-[18px]',
          isActive
            ? 'text-teal-light'
            : 'text-slate-500 group-hover:text-slate-300'
        )}
      />
      {!collapsed && (
        <span className="truncate">{label}</span>
      )}
      {isActive && !collapsed && (
        <div className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-light" />
      )}
    </Link>
  )
}
