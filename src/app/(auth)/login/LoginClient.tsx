'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'
import axios from 'axios'
import toast from 'react-hot-toast'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function LoginClient() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
  }

  const getSafeReturnTo = () => {
    const returnTo = searchParams.get('returnTo')
    if (!returnTo) return null
    if (!returnTo.startsWith('/')) return null
    if (returnTo.startsWith('//')) return null
    return returnTo
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      toast.error('Email dan password wajib diisi')
      return
    }

    setLoading(true)
    try {
      const res = await axios.post('/api/auth/login', form, { withCredentials: true })
      toast.success(res.data.message)

      const { user } = res.data.data
      // Cookie sudah di-set oleh API via Set-Cookie header (httpOnly).
      // JANGAN set ulang via document.cookie — akan membuat duplikat cookie.

      const returnTo = getSafeReturnTo()
      const target = user.role === 'admin' ? '/dashboard' : returnTo || '/'

      // 1. Refresh router cache agar Server Component & Middleware membaca cookie terbaru
      router.refresh()

      // 2. Navigasi ke halaman tujuan menggunakan hard navigation untuk mem-bypass stale prefetch cache
      setTimeout(() => {
        window.location.href = target
      }, 150)
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : 'Login gagal'
      toast.error(msg || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-800/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center shadow-lg">
              <FaCar className="text-white text-xl" />
            </div>
            <span className="text-white font-bold text-2xl">Deli Premier Car Rental</span>
          </Link>
          <h1 className="text-white font-black text-3xl mb-2">Selamat Datang</h1>
          <p className="text-slate-400 text-sm">Masuk ke akun Deli Premier Car Rental Anda</p>
        </div>

        <div className="glass border border-slate-700/60 bg-slate-900/40 rounded-2xl p-8 shadow-2xl shadow-slate-950/30">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" size={16} aria-hidden />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@contoh.com"
                  className="h-12 w-full rounded-xl border border-slate-700/60 bg-slate-900/40 pl-12 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-slate-800/80 transition-all duration-200"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-slate-300 text-xs font-semibold uppercase tracking-wider">
                  Password
                </label>
                <Link href="#" className="text-brand-400 text-xs hover:text-brand-300 transition-colors">
                  Lupa Password?
                </Link>
              </div>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" size={16} aria-hidden />
                <input
                  id="login-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter"
                  className="h-12 w-full rounded-xl border border-slate-700/60 bg-slate-900/40 pl-12 pr-12 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-slate-800/80 transition-all duration-200"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                  aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-base"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  Masuk <FiArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Belum punya akun?{' '}
              <Link href="/register" className="text-brand-400 hover:text-brand-300 font-semibold transition-colors">
                Daftar Gratis
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          © {new Date().getFullYear()} Deli Premier Car Rental. All rights reserved.
        </p>
      </motion.div>
    </div>
  )
}
