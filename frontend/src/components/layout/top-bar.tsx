'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Search, LogOut, User as UserIcon, Menu } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useAuth } from '@/hooks/use-auth'
import { Sidebar } from './sidebar'

const routeLabels: Record<string, string> = {
  '/': 'Dashboard',
  '/courses': 'Courses',
  '/attendance': 'Attendance',
  '/assignments': 'Assignments',
  '/forum': 'Forum',
  '/users': 'Users',
  '/settings': 'Settings',
}

function getPageTitle(pathname: string): string {
  if (routeLabels[pathname]) return routeLabels[pathname]
  const parentPath = '/' + pathname.split('/').filter(Boolean)[0]
  return routeLabels[parentPath] || 'Dashboard'
}

export function TopBar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const pageTitle = getPageTitle(pathname)

  const initials = user
    ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`
    : '?'

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 lg:px-6">
      {/* Left: mobile menu + page title */}
      <div className="flex items-center gap-3">
        {/* Mobile sidebar trigger */}
        <Sheet>
          <SheetTrigger
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-[260px] p-0" showCloseButton={false}>
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <Sidebar />
          </SheetContent>
        </Sheet>

        <div>
          <h1 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: search + avatar */}
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="h-9 w-[240px] bg-muted/50 pl-9 text-sm"
            readOnly
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted outline-none">
            <Avatar className="size-8">
              <AvatarFallback className="bg-teal/10 text-xs font-medium text-teal">
                {initials}
              </AvatarFallback>
            </Avatar>
            {user && (
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium leading-tight">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
                </p>
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem className="gap-2">
              <UserIcon className="size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2" variant="destructive" onClick={handleLogout}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
