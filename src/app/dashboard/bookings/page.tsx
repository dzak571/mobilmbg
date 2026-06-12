'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { FiCalendar, FiChevronDown, FiPhone, FiMapPin } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import LoadingSpinner from '@/components/LoadingSpinner'
import { IBooking } from '@/lib/types'
import { formatCurrency, formatDate } from '@/utils/formatCurrency'
import { statusConfig } from '@/utils/statusConfig'



export default function DashboardBookingsPage() {
  const [bookings, setBookings] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: '50' })
      if (filterStatus) params.set('status', filterStatus)
      const res = await axios.get(`/api/bookings?${params}`)
      setBookings(res.data.data)
    } catch {
      toast.error('Gagal memuat data booking')
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id)
    try {
      await axios.patch(`/api/bookings/${id}`, { status: newStatus })
      toast.success(`Status diupdate ke: ${statusConfig[newStatus]?.label}`)
      fetchBookings()
    } catch {
      toast.error('Gagal mengupdate status')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-white font-black text-2xl mb-1">Kelola Booking</h1>
          <p className="text-slate-400 text-sm">{bookings.length} booking ditemukan</p>
        </div>

        {/* Status filter */}
        <div className="relative self-start sm:self-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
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

      {/* Table */}
      <div className="glass border border-white/8 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" text="Memuat data booking..." />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 text-slate-500">Belum ada booking</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  {['Pelanggan', 'Mobil', 'Tanggal', 'Telepon & Alamat', 'Total', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="text-left px-4 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider first:pl-6 last:pr-6 last:text-right">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map((booking) => {
                  const car = booking.carId as unknown as { name?: string; brand?: string }
                  const user = booking.userId as unknown as { name?: string; email?: string }
                  const sc = statusConfig[booking.status]
                  const nextStatuses = sc?.next || []

                  return (
                    <motion.tr
                      key={booking._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="pl-6 pr-4 py-4">
                        <p className="text-white font-semibold text-sm">{user?.name || '-'}</p>
                        <p className="text-slate-500 text-xs">{user?.email || ''}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-white text-sm font-medium">{car?.name || '-'}</p>
                        <p className="text-slate-500 text-xs">{car?.brand || ''}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-slate-300 text-xs">
                          <FiCalendar size={12} className="text-brand-400" />
                          {formatDate(booking.startDate)}
                        </div>
                        <p className="text-slate-500 text-xs ml-4">s/d {formatDate(booking.endDate)}</p>
                      </td>
                      <td className="px-4 py-4 max-w-[200px]">
                        <div className="flex items-center gap-1.5 text-slate-300 text-xs mb-1">
                          <FiPhone size={11} className="text-brand-400 flex-shrink-0" />
                          <span>{booking.phoneNumber || '-'}</span>
                        </div>
                        <div className="flex items-start gap-1.5 text-slate-400 text-xs">
                          <FiMapPin size={11} className="text-amber-400 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-2 leading-relaxed">{booking.deliveryAddress || '-'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-white font-bold text-sm">{formatCurrency(booking.totalPrice)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-lg border ${sc?.color}`}>
                          {sc?.label}
                        </span>
                      </td>
                      <td className="pr-6 pl-4 py-4 text-right">
                        {nextStatuses.length > 0 && (
                          <div className="relative inline-block">
                            <select
                              disabled={updatingId === booking._id}
                              onChange={(e) => e.target.value && handleStatusChange(booking._id, e.target.value)}
                              className="input-dark text-xs py-1.5 pr-7 appearance-none min-w-[130px] disabled:opacity-50"
                              defaultValue=""
                            >
                              <option value="" disabled>Ubah Status</option>
                              {nextStatuses.map((s) => (
                                <option key={s} value={s}>{statusConfig[s]?.label}</option>
                              ))}
                            </select>
                            {updatingId === booking._id ? (
                              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                <LoadingSpinner size="sm" />
                              </div>
                            ) : (
                              <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={12} />
                            )}
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
