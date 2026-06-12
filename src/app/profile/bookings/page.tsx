'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiCalendar, FiClock, FiChevronDown, FiArrowLeft } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import PaymentModal from '@/components/PaymentModal'
import { IBooking } from '@/lib/types'
import { formatCurrency, formatDate } from '@/utils/formatCurrency'
import { statusConfig } from '@/utils/statusConfig'

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<IBooking | null>(null)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [paidBookings, setPaidBookings] = useState<string[]>([])

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const params = new URLSearchParams({ limit: '50' })
        if (filterStatus) params.set('status', filterStatus)
        const res = await axios.get(`/api/bookings?${params}`)
        setBookings(res.data.data || [])
      } catch {
        toast.error('Gagal memuat riwayat booking')
      } finally {
        setLoading(false)
      }
    }
    fetchBookings()
  }, [filterStatus])

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />

      {/* Page Header */}
      <div className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-900/60 to-navy-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/5 rounded-full blur-3xl" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 glass border border-brand-500/30 px-4 py-2 rounded-full mb-4">
              <FiCalendar className="text-brand-400" size={14} />
              <span className="text-brand-300 text-sm font-medium">Riwayat Pemesanan</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
              Booking <span className="gradient-text">Saya</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Lihat dan kelola semua riwayat pemesanan mobil Anda.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <Link
            href="/profile"
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
          >
            <FiArrowLeft size={16} />
            Kembali ke Profil
          </Link>

          <div className="relative self-start sm:self-auto">
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setLoading(true) }}
              className="input-dark text-sm pr-9 appearance-none min-w-[180px]"
            >
              <option value="">Semua Status</option>
              {Object.entries(statusConfig).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.label}</option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="xl" text="Memuat riwayat booking..." />
          </div>
        ) : bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-white font-bold text-xl mb-2">Belum Ada Booking</h3>
            <p className="text-slate-400 text-sm mb-6">
              {filterStatus
                ? 'Tidak ada booking dengan status tersebut.'
                : 'Anda belum memiliki riwayat pemesanan.'}
            </p>
            {filterStatus ? (
              <button
                onClick={() => { setFilterStatus(''); setLoading(true) }}
                className="btn-secondary text-sm py-2"
              >
                Lihat Semua
              </button>
            ) : (
              <Link href="/cars" className="btn-primary text-sm py-2">
                Lihat Armada
              </Link>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <p className="text-slate-400 text-sm mb-2">
              <span className="text-white font-semibold">{bookings.length}</span> booking ditemukan
            </p>

            {bookings.map((booking, i) => {
              const car = booking.carId as unknown as { name?: string; brand?: string; image?: string }
              const isPaid = paidBookings.includes(booking._id)
              const sc = statusConfig[booking.status]
              const statusLabel = isPaid ? 'Menunggu Verifikasi' : sc?.label
              const statusColor = isPaid
                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                : sc?.color

              return (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass border border-white/8 rounded-2xl p-5 card-hover"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaCar className="text-brand-400" size={20} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-white font-bold text-base truncate">{car?.name || 'Mobil'}</h3>
                        <p className="text-slate-400 text-xs">{car?.brand || ''}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                      <div className="flex items-center gap-1.5 text-slate-300 text-xs">
                        <FiClock size={12} className="text-brand-400" />
                        <span>{formatDate(booking.startDate)}</span>
                        <span className="text-slate-500">–</span>
                        <span>{formatDate(booking.endDate)}</span>
                      </div>
                      
                      {booking.status === 'pending' && !isPaid && (
                        <button
                          onClick={() => {
                            setSelectedBooking(booking)
                            setIsPaymentOpen(true)
                          }}
                          className="btn-gold text-xs py-1 px-2.5 rounded-lg font-bold"
                        >
                          Bayar Sekarang
                        </button>
                      )}

                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${statusColor}`}>
                        {statusLabel}
                      </span>
                      <span className="text-white font-bold text-sm">
                        {formatCurrency(booking.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <p className="text-slate-500 text-xs">
                        <span className="text-slate-400 font-medium">Catatan:</span> {booking.notes}
                      </p>
                    </div>
                  )}
                </motion.div>
              )
            })}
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
