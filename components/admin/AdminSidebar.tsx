"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Calendar, Settings, FileText, ArrowLeft, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/menus', label: 'Menu Management', icon: Calendar },
  { href: '/admin/voting-control', label: 'Voting Control', icon: Settings },
  { href: '/admin/reports', label: 'Procurement', icon: FileText },
]

export function AdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="w-64 sm:w-56 lg:w-64 bg-blue-900 h-screen flex flex-col shadow-lg lg:shadow-none">
      <div className="p-4 sm:p-5 lg:p-6 border-b border-blue-800">
        <h1 className="text-lg sm:text-xl font-bold text-white truncate">FoodVote Admin</h1>
      </div>
      
      <nav className="flex-1 p-3 sm:p-4 overflow-y-auto">
        <ul className="space-y-1 sm:space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => onClose?.()}
                  className={cn(
                    "flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors text-sm sm:text-base",
                    isActive
                      ? "bg-blue-800 text-white font-medium"
                      : "text-blue-200 hover:bg-blue-800 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto p-3 sm:p-4 border-t border-blue-800">
        <Link href="/dashboard" onClick={() => onClose?.()}>
          <button className="w-full flex items-center space-x-2 px-3 sm:px-4 py-2 text-blue-200 hover:bg-blue-800 rounded-lg transition-colors text-sm sm:text-base">
            <ArrowLeft className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">User View</span>
          </button>
        </Link>
      </div>
    </div>
  )
}
