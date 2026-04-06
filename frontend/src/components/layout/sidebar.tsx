'use client'

import { useState } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  FileText,
  MessageSquare,
  Users,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  GraduationCap,
} from 'lucide-react'
import { NavItem } from './nav-item'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/lib/types'
import { Separator } from '@/components/ui/separator'

interface NavEntry {
  href: string
  label: string
  icon: typeof LayoutDashboard
  roles: UserRole[]
}

const navItems: NavEntry[] = [
  {
    href: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    href: '/courses',
    label: 'Courses',
    icon: BookOpen,
    roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    href: '/attendance',
    label: 'Attendance',
    icon: ClipboardCheck,
    roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    href: '/assignments',
    label: 'Assignments',
    icon: FileText,
    roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    href: '/forum',
    label: 'Forum',
    icon: MessageSquare,
    roles: ['ADMIN', 'TEACHER', 'STUDENT'],
  },
  {
    href: '/users',
    label: 'Users',
    icon: Users,
    roles: ['ADMIN'],
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
    roles: ['ADMIN'],
  },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { role } = useAuth()

  const filteredNav = navItems.filter(
    (item) => !role || item.roles.includes(role)
  )

  return (
    <aside
      className={cn(
        'sidebar-texture flex h-screen flex-col border-r border-sidebar-border bg-sidebar-bg transition-all duration-300 ease-in-out',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Logo area */}
      <div
        className={cn(
          'flex h-16 items-center border-b border-white/5 px-4',
          collapsed && 'justify-center px-2'
        )}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-teal text-white">
            <GraduationCap className="size-[18px]" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-heading text-[15px] font-semibold tracking-tight text-white">
                Orbix
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
                LMS
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div
          className={cn(
            'mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600',
            collapsed && 'sr-only'
          )}
        >
          Navigation
        </div>
        {filteredNav.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            collapsed={collapsed}
          />
        ))}
      </nav>

      <Separator className="bg-white/5" />

      {/* Collapse toggle */}
      <div className="p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 transition-colors hover:bg-sidebar-hover hover:text-slate-300',
            collapsed && 'justify-center px-2'
          )}
        >
          {collapsed ? (
            <ChevronsRight className="size-[18px]" />
          ) : (
            <>
              <ChevronsLeft className="size-[18px]" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
