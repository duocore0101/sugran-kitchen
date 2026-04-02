'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, Users, Layers } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const isActive = (path: string) => {
    if (path === '/admin' && pathname !== '/admin') return false;
    return pathname.startsWith(path)
  }

  const navLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Categories', path: '/admin/categories', icon: Layers },
    { name: 'Products', path: '/admin/products', icon: UtensilsCrossed },
    { name: 'Users', path: '/admin/users', icon: Users },
  ]

  return (
    <div className="flex min-h-[90vh] bg-gray-50">
      {/* Sidebar sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 p-6 hidden md:block flex-shrink-0">
        <div className="font-bold text-2xl mb-8 text-primary flex items-center gap-2">
          Admin Panel
        </div>
        <nav className="space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon
            const active = isActive(link.path)
            return (
              <Link key={link.path} href={link.path} className={`flex items-center gap-3 font-medium px-4 py-3 rounded-xl transition-colors ${active ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                <Icon size={20} />
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow w-full max-w-full overflow-hidden">
        {children}
      </div>
    </div>
  )
}
