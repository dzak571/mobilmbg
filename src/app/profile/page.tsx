'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { IUser } from '@/lib/types'

export default function ProfilePage() {
  const [user, setUser] = useState<IUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await axios.get('/api/auth/me')
        setUser(res.data.data)
      } catch (err) {
        setUser(null)
        toast.error('Sesi tidak valid. Silakan login lagi.')
      } finally {
        setLoading(false)
      }
    }

    fetchMe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-white/10 shimmer" />
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="section-title">Profil Saya</h1>
        <p className="section-subtitle" style={{ marginTop: -24 }}>
          Kelola data akun Anda
        </p>

        {user ? (
          <section className="glass-dark border border-white/10 rounded-2xl p-6">
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-4">
                <p className="text-slate-400 text-sm">Nama</p>
                <p className="text-white font-bold text-xl">{user.name}</p>
              </div>

              <div className="border-b border-white/10 pb-4">
                <p className="text-slate-400 text-sm">Email</p>
                <p className="text-white font-semibold">{user.email}</p>
              </div>

              <div>
                <p className="text-slate-400 text-sm">Role</p>
                <p className="text-white font-semibold">
                  {user.role === 'admin' ? 'Admin' : 'User'}
                </p>
              </div>
            </div>

            <div className="mt-6 text-xs text-slate-500">
              Data profil diambil dari server via <code>/api/auth/me</code>.
            </div>
          </section>
        ) : (
          <section className="glass-dark border border-white/10 rounded-2xl p-6">
            <p className="text-white font-semibold mb-2">Tidak ada data profil</p>
            <p className="text-slate-400 text-sm">
              Silakan login terlebih dahulu agar profil dapat ditampilkan.
            </p>
          </section>
        )}
      </div>
    </main>
  )
}
