'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiShield, FiCalendar, FiClock, FiArrowRight } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import PaymentModal from '@/components/PaymentModal'
import { IUser, IBooking } from '@/lib/types'
import { formatCurrency, formatDate } from '@/utils/formatCurrency'
import { statusConfig } from '@/utils/statusConfig'

export default function ProfilePage() {
  const [user, setUser] = useState<IUser | null>(null)
  const [bookings, setBookings] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<IBooking | null>(null)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [paidBookings, setPaidBookings] = useState<string[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, bookingsRes] = await Promise.all([
          axios.get('/api/auth/me'),
          axios.get('/api/bookings?limit=5').catch(() => ({ data: { data: [] } })),
        ])
        setUser(userRes.data.data)
        setBookings(bookingsRes.data.data || [])
      } catch {
        setUser(null)
        toast.error('Sesi tidak valid. Silakan login lagi.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[80vh]">
          <LoadingSpinner size="xl" text="Memuat profil..." />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />

      {/* Page Header */}
      <div className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-900/60 to-navy-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/5 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 glass border border-brand-500/30 px-4 py-2 rounded-full mb-4">
              <FiUser className="text-brand-400" size={14} />
              <span className="text-brand-300 text-sm font-medium">Akun Saya</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
              Profil <span className="gradient-text">Saya</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Kelola data akun dan lihat riwayat pemesanan Anda.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {user ? (
          <div className="space-y-8">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass border border-white/10 rounded-2xl p-6 md:p-8"
            >
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                    <span className="text-white text-3xl font-black">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center border-2 border-navy-950">
                    <FiShield className="text-white" size={10} />
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-white font-black text-2xl mb-1">{user.name}</h2>
                  <p className="text-slate-400 text-sm mb-4">{user.email}</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <span className="inline-flex items-center gap-1.5 glass border border-brand-500/20 text-brand-300 text-xs font-semibold px-3 py-1.5 rounded-lg">
                      <FiShield size={11} />
                      {user.role === 'admin' ? 'Administrator' : 'Pelanggan'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 glass border border-white/10 text-slate-300 text-xs font-medium px-3 py-1.5 rounded-lg">
                      <FiCalendar size={11} />
                      Bergabung {formatDate(user.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
                <div className="glass border border-white/10 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiUser className="text-brand-400" size={16} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Nama</p>
                    <p className="text-white font-semibold text-sm">{user.name}</p>
                  </div>
                </div>
                <div className="glass border border-white/10 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiMail className="text-brand-400" size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-500 text-xs">Email</p>
                    <p className="text-white font-semibold text-sm truncate">{user.email}</p>
                  </div>
                </div>
                <div className="glass border border-white/10 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiShield className="text-brand-400" size={16} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Role</p>
                    <p className="text-white font-semibold text-sm">{user.role === 'admin' ? 'Admin' : 'User'}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent Bookings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass border border-white/10 rounded-2xl p-6 md:p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  <FiClock className="text-brand-400" />
                  Booking Terakhir
                </h3>
                <Link
                  href="/profile/bookings"
                  className="text-brand-400 hover:text-brand-300 text-sm font-medium flex items-center gap-1 transition-colors"
                >
                  Lihat Semua <FiArrowRight size={14} />
                </Link>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-white font-semibold mb-1">Belum Ada Booking</p>
                  <p className="text-slate-400 text-sm mb-4">Anda belum memiliki riwayat pemesanan.</p>
                  <Link href="/cars" className="btn-primary text-sm py-2">
                    Lihat Armada
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((booking) => {
                    const car = booking.carId as unknown as { name?: string; brand?: string }
                    const isPaid = paidBookings.includes(booking._id)
                    const sc = statusConfig[booking.status]
                    const statusLabel = isPaid ? 'Menunggu Verifikasi' : sc?.label
                    const statusColor = isPaid
                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      : sc?.color
                    return (
                      <div key={booking._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 glass rounded-2xl border border-white/5 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 bg-brand-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                            <FaCar className="text-brand-400" size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-white text-sm font-semibold truncate">{car?.name || 'Mobil'}</p>
                            <p className="text-slate-500 text-xs truncate">{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 justify-end">
                          {booking.status === 'pending' && !isPaid && (
                            <button
                              onClick={() => {
                                setSelectedBooking(booking)
                                setIsPaymentOpen(true)
                              }}
                              className="btn-gold text-[10px] py-1 px-2 rounded-lg font-bold"
                            >
                              Bayar
                            </button>
                          )}
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg border ${statusColor}`}>{statusLabel}</span>
                          <span className="text-white text-xs font-bold">{formatCurrency(booking.totalPrice)}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass border border-white/10 rounded-2xl p-8 text-center"
          >
            <div className="text-5xl mb-4">🔒</div>
            <h2 className="text-white font-bold text-xl mb-2">Tidak Ada Data Profil</h2>
            <p className="text-slate-400 text-sm mb-6">
              Silakan login terlebih dahulu agar profil dapat ditampilkan.
            </p>
            <Link href="/login" className="btn-primary">
              Masuk Sekarang
            </Link>
          </motion.div>
        )}
      </div>

      <Footer />

      {selectedBooking && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => {
            setIsPaymentOpen(false)
            setSelectedBooking(null)
          }}
          bookingId={selectedBooking._id}
          carName={(selectedBooking.carId as unknown as { name?: string }).name || 'Mobil'}
          totalPrice={selectedBooking.totalPrice}
          onConfirmSuccess={(id) => {
            setPaidBookings((prev) => [...prev, id])
          }}
        />
      )}
    </div>
  )
}
