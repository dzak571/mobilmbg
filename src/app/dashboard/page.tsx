'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FiUsers, FiCalendar, FiDollarSign, FiClock, FiCheckCircle, FiXCircle, FiActivity } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'
import axios from 'axios'
import StatsCard from '@/components/StatsCard'
import LoadingSpinner from '@/components/LoadingSpinner'
import { formatCurrency, formatDate } from '@/utils/formatCurrency'
import { IBooking } from '@/lib/types'

interface StatsData {
  totalCars: number
  availableCars: number
  rentedCars: number
  totalUsers: number
  totalBookings: number
  totalRevenue: number
  bookingsByStatus: Record<string, number>
  recentBookings: IBooking[]
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: 'Menunggu', color: 'text-yellow-400 bg-yellow-400/10' },
  confirmed: { label: 'Dikonfirmasi', color: 'text-brand-400 bg-brand-400/10' },
  active: { label: 'Aktif', color: 'text-emerald-400 bg-emerald-400/10' },
  completed: { label: 'Selesai', color: 'text-slate-400 bg-slate-400/10' },
  cancelled: { label: 'Dibatalkan', color: 'text-red-400 bg-red-400/10' },
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/stats')
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="xl" text="Memuat statistik..." />
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div>
        <h1 className="text-white font-black text-3xl mb-1">Dashboard</h1>
        <p className="text-slate-400 text-sm">Ringkasan aktivitas DriveEasy hari ini</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatsCard title="Total Armada" value={stats.totalCars} subtitle={`${stats.availableCars} tersedia · ${stats.rentedCars} disewa`} icon={FaCar} color="blue" index={0} />
        <StatsCard title="Total Pendapatan" value={formatCurrency(stats.totalRevenue)} subtitle="Dari booking confirmed/selesai" icon={FiDollarSign} color="gold" index={1} />
        <StatsCard title="Total Booking" value={stats.totalBookings} subtitle={`${stats.bookingsByStatus.pending || 0} menunggu konfirmasi`} icon={FiCalendar} color="green" index={2} />
        <StatsCard title="Total Pelanggan" value={stats.totalUsers} subtitle="Akun terdaftar aktif" icon={FiUsers} color="purple" index={3} />
      </div>

      {/* Status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="glass border border-white/8 rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-5 flex items-center gap-2">
              <FiActivity className="text-brand-400" />
              Status Booking
            </h3>
            <div className="space-y-3">
              {Object.entries(statusConfig).map(([key, cfg]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${cfg.color}`}>
                    {cfg.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-500"
                        style={{ width: stats.totalBookings > 0 ? `${((stats.bookingsByStatus[key] || 0) / stats.totalBookings) * 100}%` : '0%' }}
                      />
                    </div>
                    <span className="text-white font-bold text-sm w-6 text-right">{stats.bookingsByStatus[key] || 0}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Mobil Tersedia</span>
                <span className="text-emerald-400 font-bold">{stats.availableCars}/{stats.totalCars}</span>
              </div>
              <div className="mt-2 w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: stats.totalCars > 0 ? `${(stats.availableCars / stats.totalCars) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-2">
          <div className="glass border border-white/8 rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-5 flex items-center gap-2">
              <FiClock className="text-brand-400" />
              Booking Terbaru
            </h3>
            {stats.recentBookings.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">Belum ada booking</div>
            ) : (
              <div className="space-y-3">
                {stats.recentBookings.map((booking) => {
                  const car = booking.carId as unknown as { name?: string }
                  const user = booking.userId as unknown as { name?: string; email?: string }
                  const sc = statusConfig[booking.status]
                  return (
                    <div key={booking._id} className="flex items-center justify-between p-3 glass rounded-xl border border-white/5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-brand-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FaCar className="text-brand-400" size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-white text-sm font-semibold truncate">{car?.name || 'Mobil'}</p>
                          <p className="text-slate-500 text-xs truncate">{user?.name || 'User'} · {formatDate(booking.startDate)}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0 ml-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${sc?.color}`}>{sc?.label}</span>
                        <span className="text-white text-xs font-bold">{formatCurrency(booking.totalPrice)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
