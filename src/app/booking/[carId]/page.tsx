'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { FiCalendar, FiArrowLeft, FiCheck, FiAlertCircle } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import LoadingSpinner from '@/components/LoadingSpinner'
import { ICar } from '@/lib/types'
import { formatCurrency, calculateDays, calculateTotal } from '@/utils/formatCurrency'

export default function BookingPage() {
  const { carId } = useParams()
  const router = useRouter()
  const [car, setCar] = useState<ICar | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
    notes: '',
  })

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!carId) return
    axios.get(`/api/cars/${carId}`)
      .then((res) => setCar(res.data.data))
      .catch(() => { toast.error('Mobil tidak ditemukan'); router.push('/cars') })
      .finally(() => setLoading(false))
  }, [carId, router])

  const days = form.startDate && form.endDate ? calculateDays(form.startDate, form.endDate) : 0
  const totalPrice = car && days > 0 ? calculateTotal(car.pricePerDay, form.startDate, form.endDate) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.startDate || !form.endDate) { toast.error('Pilih tanggal sewa'); return }
    if (new Date(form.endDate) <= new Date(form.startDate)) { toast.error('Tanggal selesai harus setelah tanggal mulai'); return }

    setSubmitting(true)
    try {
      await axios.post('/api/bookings', { carId, ...form })
      toast.success('Booking berhasil! Tim kami akan segera menghubungi Anda.')
      router.push('/')
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : 'Booking gagal'
      if (msg?.includes('login') || msg?.includes('autentik')) {
        toast.error('Silakan login terlebih dahulu')
        router.push('/login')
      } else {
        toast.error(msg || 'Terjadi kesalahan')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <LoadingSpinner size="xl" text="Memuat halaman booking..." />
      </div>
    )
  }

  if (!car) return null

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        {/* Back */}
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
          <FiArrowLeft size={18} />
          <span className="text-sm">Kembali</span>
        </button>

        <div className="mb-8 text-center">
          <h1 className="text-white font-black text-4xl mb-2">Form Pemesanan</h1>
          <p className="text-slate-400">Lengkapi detail pemesanan Anda di bawah ini</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3"
          >
            <form onSubmit={handleSubmit} className="glass border border-white/10 rounded-2xl p-6 space-y-6">
              <h2 className="text-white font-bold text-lg border-b border-white/10 pb-4">Detail Pemesanan</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Tanggal Mulai *
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                      id="booking-start-date"
                      type="date"
                      value={form.startDate}
                      min={today}
                      onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                      className="input-dark pl-10 text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Tanggal Selesai *
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                      id="booking-end-date"
                      type="date"
                      value={form.endDate}
                      min={form.startDate || today}
                      onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                      className="input-dark pl-10 text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              {days > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass border border-brand-500/30 rounded-xl p-4 flex items-center gap-3"
                >
                  <FiCheck className="text-brand-400 flex-shrink-0" size={18} />
                  <p className="text-slate-300 text-sm">
                    Durasi: <span className="text-white font-bold">{days} hari</span>
                  </p>
                </motion.div>
              )}

              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Catatan (Opsional)
                </label>
                <textarea
                  id="booking-notes"
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Permintaan khusus, lokasi antar-jemput, dll..."
                  className="input-dark text-sm resize-none"
                  rows={3}
                />
              </div>

              <div className="glass border border-amber-500/20 rounded-xl p-4 flex gap-3">
                <FiAlertCircle className="text-amber-400 flex-shrink-0 mt-0.5" size={16} />
                <div className="text-xs text-slate-400 leading-relaxed">
                  Dengan memesan, Anda menyetujui syarat dan ketentuan DriveEasy. Pembayaran dilakukan saat pengambilan mobil.
                </div>
              </div>

              <button
                id="booking-submit"
                type="submit"
                disabled={submitting || days === 0}
                className="w-full btn-gold py-4 text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? <LoadingSpinner size="sm" /> : `Konfirmasi Pemesanan · ${days > 0 ? formatCurrency(totalPrice) : 'Pilih tanggal'}`}
              </button>
            </form>
          </motion.div>

          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="glass border border-white/10 rounded-2xl overflow-hidden sticky top-24">
              <div className="relative h-44">
                <Image src={car.image} alt={car.name} fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-white font-bold text-lg leading-tight">{car.name}</p>
                  <p className="text-slate-300 text-xs">{car.brand} • {car.year}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Harga per hari</span>
                  <span className="text-white font-medium">{formatCurrency(car.pricePerDay)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Durasi</span>
                  <span className="text-white font-medium">{days > 0 ? `${days} hari` : '-'}</span>
                </div>
                <div className="border-t border-white/10 pt-3 flex justify-between">
                  <span className="text-slate-300 font-semibold">Total</span>
                  <span className="text-brand-300 font-black text-lg">
                    {days > 0 ? formatCurrency(totalPrice) : '-'}
                  </span>
                </div>
                <div className="text-xs text-slate-500 pt-1">
                  * Harga sudah termasuk pajak dan asuransi dasar
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
