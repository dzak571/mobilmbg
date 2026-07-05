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
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null)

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
                  {['Pelanggan', 'Mobil', 'Tanggal', 'Telepon & Alamat', 'Total', 'Bukti Bayar', 'Status', 'Aksi'].map((h) => (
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
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="text-white font-bold text-sm">{formatCurrency(booking.totalPrice)}</span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {booking.paymentProof ? (
                          <div className="relative group cursor-pointer w-12 h-12 rounded-lg overflow-hidden border border-white/10"
                               onClick={() => setSelectedProofUrl(booking.paymentProof || '')}>
                            <img
                              src={booking.paymentProof}
                              alt="Bukti Transfer"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <span className="text-[10px] text-white font-semibold">Lihat</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-xs italic">Belum diunggah</span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-lg border ${sc?.color}`}>
                          {sc?.label}
                        </span>
                      </td>
                      <td className="pr-6 pl-4 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {booking.status === 'pending' && booking.paymentProof && (
                            <button
                              disabled={updatingId === booking._id}
                              onClick={() => handleStatusChange(booking._id, 'confirmed')}
                              className="bg-brand-500 hover:bg-brand-600 text-slate-950 text-xs font-bold py-1.5 px-3 rounded-lg shadow transition-colors disabled:opacity-50"
                            >
                              Konfirmasi
                            </button>
                          )}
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
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Preview Bukti Bayar */}
      {selectedProofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedProofUrl(null)}>
          <div className="relative max-w-2xl max-h-[85vh] bg-navy-900 border border-white/15 rounded-3xl p-3 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedProofUrl(null)}
              className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <img
              src={selectedProofUrl}
              alt="Bukti Pembayaran Penuh"
              className="max-w-full max-h-[80vh] rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
