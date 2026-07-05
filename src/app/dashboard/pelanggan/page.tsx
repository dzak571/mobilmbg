'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers, FiSearch, FiTrash2, FiKey, FiX, FiAlertTriangle,
  FiEye, FiEyeOff, FiRefreshCw, FiUser, FiMail, FiCalendar, FiCheck
} from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import { IUser } from '@/lib/types'

// ─── Modal Hapus Pelanggan ─────────────────────────────────────────────────────
function DeleteModal({
  user,
  onConfirm,
  onClose,
  loading,
}: {
  user: IUser
  onConfirm: () => void
  onClose: () => void
  loading: boolean
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="bg-[#0f172a] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center flex-shrink-0">
            <FiAlertTriangle className="text-red-400" size={20} />
          </div>
          <div>
            <h3 className="text-white font-bold text-base">Hapus Pelanggan</h3>
            <p className="text-slate-400 text-xs">Tindakan ini tidak dapat dibatalkan</p>
          </div>
        </div>

        <p className="text-slate-300 text-sm mb-6">
          Apakah Anda yakin ingin menghapus akun{' '}
          <span className="text-white font-semibold">{user.name}</span>?
          Semua data terkait pelanggan ini akan ikut terhapus.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FiTrash2 size={14} />
            )}
            {loading ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Modal Reset Password ──────────────────────────────────────────────────────
function ResetPasswordModal({
  user,
  onConfirm,
  onClose,
  loading,
}: {
  user: IUser
  onConfirm: (newPassword: string) => void
  onClose: () => void
  loading: boolean
}) {
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('Password minimal 6 karakter')
      return
    }
    onConfirm(newPassword)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="bg-[#0f172a] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
              <FiKey className="text-brand-400" size={20} />
            </div>
            <div>
              <h3 className="text-white font-bold text-base">Reset Password</h3>
              <p className="text-slate-400 text-xs truncate max-w-[160px]">{user.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <FiX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-300 text-xs font-medium mb-1.5">
              Password Baru
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500/50 focus:bg-white/8 transition-all pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            {newPassword.length > 0 && newPassword.length < 6 && (
              <p className="text-red-400 text-xs mt-1">Minimal 6 karakter</p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || newPassword.length < 6}
              className="flex-1 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white transition-all text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <FiCheck size={14} />
              )}
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// ─── Kartu statistik kecil ─────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color }: {
  label: string
  value: number
  icon: React.ElementType
  color: string
}) {
  return (
    <div className="glass-dark border border-white/8 rounded-2xl p-4 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-white text-xl font-bold">{value}</p>
      </div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function KelolaPelangganPage() {
  const [users, setUsers] = useState<IUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<IUser | null>(null)
  const [resetTarget, setResetTarget] = useState<IUser | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchUsers = useCallback(async (q: string) => {
    setLoading(true)
    try {
      const res = await axios.get('/api/users', { params: { search: q } })
      setUsers(res.data.data)
    } catch {
      toast.error('Gagal memuat data pelanggan')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers(search)
  }, [search, fetchUsers])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setActionLoading(true)
    try {
      await axios.delete(`/api/users/${deleteTarget._id}`)
      toast.success(`Akun "${deleteTarget.name}" berhasil dihapus`)
      setDeleteTarget(null)
      fetchUsers(search)
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) ? err.response?.data?.message : 'Gagal menghapus pelanggan'
      toast.error(msg || 'Gagal menghapus pelanggan')
    } finally {
      setActionLoading(false)
    }
  }

  const handleResetPassword = async (newPassword: string) => {
    if (!resetTarget) return
    setActionLoading(true)
    try {
      await axios.patch(`/api/users/${resetTarget._id}`, { newPassword })
      toast.success(`Password "${resetTarget.name}" berhasil direset`)
      setResetTarget(null)
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) ? err.response?.data?.message : 'Gagal mereset password'
      toast.error(msg || 'Gagal mereset password')
    } finally {
      setActionLoading(false)
    }
  }

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
    })

  return (
    <>
      {/* Modals */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteModal
            user={deleteTarget}
            onConfirm={handleDelete}
            onClose={() => setDeleteTarget(null)}
            loading={actionLoading}
          />
        )}
        {resetTarget && (
          <ResetPasswordModal
            user={resetTarget}
            onConfirm={handleResetPassword}
            onClose={() => setResetTarget(null)}
            loading={actionLoading}
          />
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h2 className="text-white text-2xl font-bold">Kelola Pelanggan</h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Kelola akun, hapus, atau reset password pelanggan
            </p>
          </div>
          <button
            onClick={() => fetchUsers(search)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-medium self-start sm:self-auto"
          >
            <FiRefreshCw size={15} />
            Refresh
          </button>
        </motion.div>

        {/* Stat cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 sm:grid-cols-2 gap-3"
        >
          <StatCard
            label="Total Pelanggan"
            value={users.length}
            icon={FiUsers}
            color="bg-gradient-to-br from-brand-500 to-brand-700"
          />
          <StatCard
            label="Hasil Pencarian"
            value={users.length}
            icon={FiSearch}
            color="bg-gradient-to-br from-emerald-500 to-emerald-700"
          />
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative"
        >
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama atau email pelanggan..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500/50 focus:bg-white/8 transition-all"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            >
              <FiX size={15} />
            </button>
          )}
        </motion.div>

        {/* Table / List */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-dark border border-white/8 rounded-2xl overflow-hidden"
        >
          {/* Desktop table header */}
          <div className="hidden md:grid grid-cols-[1fr_1.5fr_auto_auto] gap-4 px-6 py-3 border-b border-white/8 text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><FiUser size={12} /> Nama</span>
            <span className="flex items-center gap-1.5"><FiMail size={12} /> Email</span>
            <span className="flex items-center gap-1.5"><FiCalendar size={12} /> Bergabung</span>
            <span>Aksi</span>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <span className="w-8 h-8 border-2 border-white/10 border-t-brand-500 rounded-full animate-spin" />
              <p className="text-slate-400 text-sm">Memuat data pelanggan...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
                <FiUsers className="text-slate-500" size={24} />
              </div>
              <div className="text-center">
                <p className="text-slate-300 font-medium">Tidak ada pelanggan</p>
                <p className="text-slate-500 text-sm mt-0.5">
                  {searchInput ? 'Tidak ada hasil untuk pencarian ini' : 'Belum ada pelanggan yang terdaftar'}
                </p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {users.map((user, idx) => (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="px-4 md:px-6 py-4 hover:bg-white/3 transition-colors"
                >
                  {/* Desktop row */}
                  <div className="hidden md:grid grid-cols-[1fr_1.5fr_auto_auto] gap-4 items-center">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500/30 to-brand-700/30 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-brand-300 text-sm font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-white text-sm font-medium truncate">{user.name}</span>
                    </div>
                    <span className="text-slate-400 text-sm truncate">{user.email}</span>
                    <span className="text-slate-500 text-xs whitespace-nowrap">{formatDate(user.createdAt)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setResetTarget(user)}
                        title="Reset Password"
                        className="p-2 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
                      >
                        <FiKey size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(user)}
                        title="Hapus Pelanggan"
                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Mobile card */}
                  <div className="md:hidden flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/30 to-brand-700/30 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-brand-300 font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{user.name}</p>
                      <p className="text-slate-400 text-xs truncate">{user.email}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{formatDate(user.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setResetTarget(user)}
                        className="p-2 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
                      >
                        <FiKey size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(user)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && users.length > 0 && (
            <div className="px-6 py-3 border-t border-white/8 text-slate-500 text-xs">
              Menampilkan {users.length} pelanggan
            </div>
          )}
        </motion.div>
      </div>
    </>
  )
}
