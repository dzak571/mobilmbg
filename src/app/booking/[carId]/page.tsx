'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { FiCalendar, FiArrowLeft, FiCheck, FiAlertCircle, FiCheckCircle, FiPhone, FiMapPin } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import { IBooking, ICar } from '@/lib/types'
import { formatCurrency, calculateDays, calculateTotal } from '@/utils/formatCurrency'

type BookingDraft = {
  startDate: string
  endDate: string
  notes: string
  phoneNumber: string
  deliveryAddress: string
}

type BookingSuccess = {
  bookingId: string
  startDate: string
  endDate: string
  days: number
  totalPrice: number
}

const draftStorageKey = (carId: string) => `booking-draft:${carId}`
const resumeStorageKey = (carId: string) => `booking-resume:${carId}`

export default function BookingPage() {
  const { carId } = useParams()
  const router = useRouter()
  const [car, setCar] = useState<ICar | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState<BookingSuccess | null>(null)
  const [resumePending, setResumePending] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [form, setForm] = useState<BookingDraft>({
    startDate: '',
    endDate: '',
    notes: '',
    phoneNumber: '',
    deliveryAddress: '',
  })

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!carId || typeof carId !== 'string') return

    const savedDraft = sessionStorage.getItem(draftStorageKey(carId))
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as Partial<BookingDraft>
        setForm({
          startDate: parsed.startDate || '',
          endDate: parsed.endDate || '',
          notes: parsed.notes || '',
          phoneNumber: parsed.phoneNumber || '',
          deliveryAddress: parsed.deliveryAddress || '',
        })
      } catch {
        sessionStorage.removeItem(draftStorageKey(carId))
      }
    }

    if (sessionStorage.getItem(resumeStorageKey(carId)) === '1') {
      setResumePending(true)
    }

    // Middleware sudah memproteksi /booking/* — jika user sampai di sini, berarti sudah login.
    // Auth check ini hanya untuk menandai authReady agar auto-resume booking berjalan.
    axios
      .get('/api/auth/me', { withCredentials: true })
      .then(() => setAuthReady(true))
      .catch(() => {
        // Jika auth gagal setelah melewati middleware, kemungkinan cookie expired mid-session.
        // Tidak redirect di sini — biarkan middleware handle saat user submit booking.
        setAuthReady(false)
      })

    axios
      .get(`/api/cars/${carId}`)
      .then((res) => setCar(res.data.data))
      .catch(() => {
        toast.error('Mobil tidak ditemukan')
        router.push('/cars')
      })
      .finally(() => setLoading(false))
  }, [carId, router])

  useEffect(() => {
    if (!carId || typeof carId !== 'string') return

    const draft: BookingDraft = {
      startDate: form.startDate,
      endDate: form.endDate,
      notes: form.notes,
      phoneNumber: form.phoneNumber,
      deliveryAddress: form.deliveryAddress,
    }

    if (!draft.startDate && !draft.endDate && !draft.notes && !draft.phoneNumber && !draft.deliveryAddress) {
      sessionStorage.removeItem(draftStorageKey(carId))
      return
    }

    sessionStorage.setItem(draftStorageKey(carId), JSON.stringify(draft))
  }, [carId, form])

  useEffect(() => {
    if (!carId || typeof carId !== 'string') return
    if (!resumePending || loading || submitting || !car || !authReady) return
    if (!form.startDate || !form.endDate) return

    const timer = setTimeout(() => {
      setResumePending(false)
      void submitBooking(true)
    }, 300)

    return () => clearTimeout(timer)
  }, [authReady, carId, car, form.endDate, form.startDate, loading, resumePending, submitting])

  const days = useMemo(
    () => (form.startDate && form.endDate ? calculateDays(form.startDate, form.endDate) : 0),
    [form.startDate, form.endDate]
  )

  const totalPrice = useMemo(
    () => (car && days > 0 ? calculateTotal(car.pricePerDay, form.startDate, form.endDate) : 0),
    [car, days, form.startDate, form.endDate]
  )

  const submitBooking = async (isAutoResume = false) => {
    if (!form.startDate || !form.endDate) {
      toast.error('Pilih tanggal sewa')
      return
    }
    if (new Date(form.endDate) <= new Date(form.startDate)) {
      toast.error('Tanggal selesai harus setelah tanggal mulai')
      return
    }
    if (!form.phoneNumber.trim()) {
      toast.error('Nomor telepon wajib diisi')
      return
    }
    if (!form.deliveryAddress.trim()) {
      toast.error('Alamat pengantaran wajib diisi')
      return
    }

    if (isAutoResume && typeof carId === 'string') {
      sessionStorage.removeItem(resumeStorageKey(carId))
    }

    setSubmitting(true)
    try {
      const res = await axios.post<{ data: IBooking }>('/api/bookings', { carId, ...form }, { withCredentials: true })
      const booking = res.data.data

      setBookingSuccess({
        bookingId: booking._id,
        startDate: booking.startDate,
        endDate: booking.endDate,
        days: calculateDays(booking.startDate, booking.endDate),
        totalPrice: booking.totalPrice,
      })

      if (typeof carId === 'string') {
        sessionStorage.removeItem(draftStorageKey(carId))
        sessionStorage.removeItem(resumeStorageKey(carId))
      }

      toast.success('Booking berhasil dibuat')
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : 'Booking gagal'

      if (msg?.includes('login') || msg?.includes('autentik')) {
        toast.error('Silakan login terlebih dahulu')
        if (typeof carId === 'string') {
          sessionStorage.setItem(draftStorageKey(carId), JSON.stringify(form))
          sessionStorage.setItem(resumeStorageKey(carId), '1')
        }
        router.push(`/login?returnTo=${encodeURIComponent(`/booking/${carId}`)}`)
      } else {
        if (typeof carId === 'string') {
          sessionStorage.removeItem(resumeStorageKey(carId))
        }
        toast.error(msg || 'Terjadi kesalahan')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await submitBooking(false)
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
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <FiArrowLeft size={18} />
          <span className="text-sm">Kembali</span>
        </button>

        <div className="mb-8 text-center px-4">
          <h1 className="text-white font-black text-3xl sm:text-4xl mb-2 break-words">Form Pemesanan</h1>
          <p className="text-slate-400 text-sm sm:text-base">Lengkapi detail pemesanan Anda di bawah ini</p>
        </div>

        {bookingSuccess ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass border border-emerald-500/20 rounded-2xl p-6 md:p-8 mb-8"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <FiCheckCircle className="text-emerald-400" size={24} />
              </div>

              <div className="flex-1">
                <h2 className="text-white font-black text-2xl mb-2">Booking berhasil dibuat</h2>
                <p className="text-slate-300 text-sm mb-6">
                  Pesanan Anda sudah tersimpan. Berikut ringkasannya:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass rounded-xl border border-white/10 p-4">
                    <p className="text-slate-500 text-xs mb-1">Durasi</p>
                    <p className="text-white font-bold text-lg">{bookingSuccess.days} hari</p>
                  </div>
                  <div className="glass rounded-xl border border-white/10 p-4">
                    <p className="text-slate-500 text-xs mb-1">Tanggal Sewa</p>
                    <p className="text-white font-bold text-sm">
                      {bookingSuccess.startDate} s/d {bookingSuccess.endDate}
                    </p>
                  </div>
                  <div className="glass rounded-xl border border-white/10 p-4">
                    <p className="text-slate-500 text-xs mb-1">Total</p>
                    <p className="text-brand-300 font-black text-lg">{formatCurrency(bookingSuccess.totalPrice)}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => router.push('/profile/bookings')}
                    className="btn-gold px-5 py-3"
                  >
                    Lihat Booking Saya
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/cars')}
                    className="btn-secondary px-5 py-3"
                  >
                    Lanjut Pilih Mobil Lain
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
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
                    <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none z-10" size={15} />
                    <input
                      id="booking-start-date"
                      type="date"
                      value={form.startDate}
                      min={today}
                      onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      className="input-dark pl-11 text-sm cursor-pointer"
                      required
                      disabled={submitting || Boolean(bookingSuccess)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Tanggal Selesai *
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none z-10" size={15} />
                    <input
                      id="booking-end-date"
                      type="date"
                      value={form.endDate}
                      min={form.startDate || today}
                      onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      className="input-dark pl-11 text-sm cursor-pointer"
                      required
                      disabled={submitting || Boolean(bookingSuccess)}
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
                  placeholder="Permintaan khusus, dll..."
                  className="input-dark text-sm resize-none"
                  rows={2}
                  disabled={submitting || Boolean(bookingSuccess)}
                />
              </div>

              {/* ─── Informasi Kontak & Pengantaran ─── */}
              <div className="border-t border-white/10 pt-5 space-y-4">
                <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                  <FiMapPin className="text-brand-400" size={16} />
                  Informasi Pengantaran
                </h3>

                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Nomor Telepon *
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none z-10" size={15} />
                    <input
                      id="booking-phone"
                      type="tel"
                      value={form.phoneNumber}
                      onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                      placeholder="Contoh: 08123456789"
                      className="input-dark pl-11 text-sm"
                      required
                      disabled={submitting || Boolean(bookingSuccess)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">
                    Alamat Pengantaran Mobil *
                  </label>
                  <div className="relative">
                    <FiMapPin className="absolute left-4 top-3.5 text-slate-500 pointer-events-none z-10" size={15} />
                    <textarea
                      id="booking-address"
                      value={form.deliveryAddress}
                      onChange={(e) => setForm((p) => ({ ...p, deliveryAddress: e.target.value }))}
                      placeholder="Masukkan alamat lengkap (jalan, kelurahan, kota)..."
                      className="input-dark pl-11 text-sm resize-none"
                      rows={3}
                      required
                      disabled={submitting || Boolean(bookingSuccess)}
                    />
                  </div>
                </div>
              </div>

              <div className="glass border border-amber-500/20 rounded-xl p-4 flex gap-3">
                <FiAlertCircle className="text-amber-400 flex-shrink-0 mt-0.5" size={16} />
                <div className="text-xs text-slate-400 leading-relaxed">
                  Dengan memesan, Anda menyetujui syarat dan ketentuan Deli Premier Car Rental. Pembayaran dilakukan saat pengambilan mobil.
                </div>
              </div>

              <button
                id="booking-submit"
                type="submit"
                disabled={submitting || days === 0 || Boolean(bookingSuccess)}
                className="w-full btn-gold py-4 text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <LoadingSpinner size="sm" />
                ) : bookingSuccess ? (
                  'Booking Tersimpan'
                ) : (
                  `Konfirmasi Pemesanan · ${days > 0 ? formatCurrency(totalPrice) : 'Pilih tanggal'}`
                )}
              </button>
            </form>
          </motion.div>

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
                  <p className="text-slate-300 text-xs">
                    {car.brand} • {car.year}
                  </p>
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
      <Footer />
    </div>
  )
}
