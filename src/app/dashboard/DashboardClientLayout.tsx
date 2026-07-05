 'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiUsers, FiCalendar, FiDollarSign, FiLogOut, FiGrid, FiList, FiMenu, FiX } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'
import axios from 'axios'
import toast from 'react-hot-toast'
import { IUser } from '@/lib/types'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { href: '/dashboard/cars', label: 'Kelola Mobil', icon: FaCar },
  { href: '/dashboard/bookings', label: 'Kelola Booking', icon: FiCalendar },
  { href: '/dashboard/pelanggan', label: 'Kelola Pelanggan', icon: FiUsers },
  { href: '/cars', label: 'Lihat Website', icon: FiList },
]

export default function DashboardClientLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    let isMounted = true

    axios
      .get('/api/auth/me')
      .then((res) => {
        if (!isMounted) return
        setUser(res.data.data)
      })
      .catch(() => {
        if (!isMounted) return
        router.push('/login')
      })

    return () => {
      isMounted = false
    }
  }, [router])

  const handleLogout = async () => {
    await axios.post('/api/auth/logout')
    toast.success('Logout berhasil')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-navy-950 flex">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 glass-dark border-r border-white/8 z-40 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-6 border-b border-white/8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center">
              <FaCar className="text-white text-sm" />
            </div>
            <span className="text-white font-bold">Deli Premier Car Rental</span>
          </Link>

          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <FiX size={18} />
          </button>
        </div>

        {/* Admin info */}
        {user && (
          <div className="px-4 py-4 border-b border-white/8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
                <span className="text-white text-sm font-bold">{user.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold truncate">{user.name}</p>
                <p className="text-brand-400 text-xs">Administrator</p>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(href) && href !== '/cars'

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-brand-600/20 border border-brand-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={17} className={`flex-shrink-0 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/8">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
          >
            <FiLogOut size={17} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col">
        {/* Top bar */}
        <header className="glass-dark border-b border-white/8 px-4 sm:px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden glass border border-white/10 p-2 rounded-xl text-slate-400 hover:text-white"
            aria-label="Buka menu"
          >
            <FiMenu size={18} />
          </button>

          <div>
            <h1 className="text-white font-bold text-lg leading-none">Admin Panel</h1>
            <p className="text-slate-500 text-xs mt-0.5">Deli Premier Car Rental Management System</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
