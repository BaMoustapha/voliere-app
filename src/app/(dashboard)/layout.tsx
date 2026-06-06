'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { logout } from '@/lib/auth'

const NAV = [
  { href: '/',              label: 'Dashboard',     icon: '📊' },
  { href: '/pigeons',       label: 'Pigeons',       icon: '🕊️' },
  { href: '/couples',       label: 'Couples',       icon: '💑' },
  { href: '/reproductions', label: 'Reproductions', icon: '🥚' },
  { href: '/cages',         label: 'Cases',         icon: '🏠' },
  { href: '/sorties',       label: 'Sorties',       icon: '📤' },
  { href: '/visualisation', label: 'Visualisation', icon: '🗺️' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router   = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  useEffect(() => { setOpen(false) }, [pathname])

  if (!mounted) {
    // Côté serveur, ne rien rendre pour éviter les mismatches
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400">Chargement...</div>
      </div>
    )
  }

  if (!user) {
    return null // Ne rien rendre, la redirection se fera côté client
  }

  const currentPage = NAV.find(n => n.href === '/' ? pathname === '/' : pathname.startsWith(n.href))

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="md:hidden flex items-center justify-between
                         px-4 py-3 bg-gray-900 border-b border-gray-800 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="text-lg">🕊️</span>
          <span className="text-white font-semibold text-sm">{currentPage?.label ?? 'Volière'}</span>
        </div>
        <button onClick={() => setOpen(!open)} aria-label="Menu"
          className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition-colors">
          {open ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </header>

      {open && (
        <div className="md:hidden fixed inset-0 bg-black/60 z-20" onClick={() => setOpen(false)} />
      )}

      <div className="flex">
        <aside className={`
          fixed md:static inset-y-0 left-0 z-20
          w-56 bg-gray-900 border-r border-gray-800 flex flex-col
          transition-transform duration-200 ease-in-out
          md:translate-x-0 md:h-screen
          top-[49px] h-[calc(100vh-49px)]
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="hidden md:block p-5 border-b border-gray-800">
            <div className="text-xl font-bold text-white">🕊️ Volière</div>
            <div className="text-xs text-gray-500 mt-1">Baay Pitàq</div>
          </div>
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV.map(({ href, label, icon }) => {
              const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <Link key={href} href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                    ${active ? 'bg-blue-600 text-white font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
                  <span>{icon}</span>
                  {label}
                </Link>
              )
            })}
          </nav>
          <div className="p-3 border-t border-gray-800">
            <div className="text-xs text-gray-500 px-3 mb-2 truncate">{user.email}</div>
            <button onClick={() => {
              document.cookie = 'session=; path=/; max-age=0'
              logout().then(() => router.push('/login')).catch(() => router.push('/login'))
            }}
              className="w-full text-left px-3 py-2 text-sm text-gray-400
                         hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors">
              Déconnexion
            </button>
          </div>
        </aside>
        <main className="flex-1 min-w-0 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
