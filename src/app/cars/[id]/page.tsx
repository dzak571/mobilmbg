'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiUsers, FiZap, FiDroplet, FiCalendar, FiArrowLeft, FiStar, FiShield } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import { ICar } from '@/lib/types'
import { formatCurrency } from '@/utils/formatCurrency'

export default function CarDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [car, setCar] = useState<ICar | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    axios.get(`/api/cars/${id}`)
      .then((res) => setCar(res.data.data))
      .catch(() => toast.error('Mobil tidak ditemukan'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <LoadingSpinner size="xl" text="Memuat detail mobil..." />
      </div>
    )
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center gap-4">
        <p className="text-white text-xl font-bold">Mobil tidak ditemukan</p>
        <Link href="/cars" className="btn-primary">Kembali ke Daftar</Link>
      </div>
    )
  }

  const specs = [
    { icon: FiUsers, label: 'Kapasitas', value: `${car.seats} Penumpang` },
    { icon: FiZap, label: 'Transmisi', value: car.transmission === 'automatic' ? 'Matic' : 'Manual' },
    { icon: FiDroplet, label: 'Bahan Bakar', value: car.fuelType.charAt(0).toUpperCase() + car.fuelType.slice(1) },
    { icon: FiCalendar, label: 'Tahun', value: String(car.year) },
  ]

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-8">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <FiArrowLeft size={18} />
            <span className="text-sm">Kembali ke Daftar</span>
          </button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden">
              <Image src={car.image} alt={car.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="glass border border-white/20 text-white text-sm font-semibold px-3 py-1.5 rounded-xl">{car.category}</span>
              </div>
              <div className="absolute top-4 right-4">
                {car.available ? (
                  <span className="badge-available">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />Tersedia
                  </span>
                ) : (
                  <span className="badge-unavailable">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />Disewa
                  </span>
                )}
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { icon: FiShield, text: 'Asuransi Lengkap' },
                { icon: FiStar, text: 'Rating 4.9/5' },
                { icon: FiCalendar, text: 'Booking Mudah' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="glass border border-white/10 rounded-xl p-3 flex flex-col items-center gap-1.5 text-center">
                  <Icon className="text-brand-400" size={16} />
                  <span className="text-slate-300 text-xs">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-2 text-slate-400 text-sm">{car.brand} • {car.year}</div>
            <h1 className="text-white font-black text-4xl mb-4">{car.name}</h1>
            <p className="text-slate-300 leading-relaxed mb-6">{car.description}</p>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="glass border border-white/10 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="text-brand-400" size={16} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">{label}</p>
                    <p className="text-white font-semibold text-sm">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price & CTA */}
            <div className="glass border border-brand-500/20 rounded-2xl p-6">
              <div className="flex items-end justify-between mb-5">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Harga Sewa</p>
                  <p className="text-white font-black text-3xl">{formatCurrency(car.pricePerDay)}</p>
                  <p className="text-slate-500 text-xs mt-0.5">per hari · sudah termasuk pajak</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-xs mb-1">Contoh 3 hari</p>
                  <p className="text-brand-300 font-bold text-lg">{formatCurrency(car.pricePerDay * 3)}</p>
                </div>
              </div>

              {car.available ? (
                <Link
                  href={`/booking/${car._id}`}
                  id={`book-car-${car._id}`}
                  className="btn-gold w-full flex items-center justify-center gap-2 text-base py-4"
                >
                  Pesan Sekarang
                </Link>
              ) : (
                <div className="w-full bg-white/5 text-slate-500 font-semibold py-4 rounded-xl text-center text-sm">
                  Mobil Sedang Disewa
                </div>
              )}

              <p className="text-slate-500 text-xs text-center mt-3">
                Pembatalan gratis hingga 24 jam sebelum penyewaan
              </p>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
