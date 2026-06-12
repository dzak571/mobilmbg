'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CarCard from '@/components/CarCard'
import CarFilter from '@/components/CarFilter'
import { CardSkeleton } from '@/components/LoadingSpinner'
import { ICar, PaginationMeta } from '@/lib/types'
import { FiChevronLeft, FiChevronRight, FiGrid } from 'react-icons/fi'

interface FilterState {
  search: string
  brand: string
  transmission: string
  category: string
  minPrice: string
  maxPrice: string
  available: string
}

const defaultFilters: FilterState = {
  search: '',
  brand: '',
  transmission: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  available: '',
}

export default function CarsPage() {
  const [cars, setCars] = useState<ICar[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 12, total: 0, totalPages: 1 })
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCars = useCallback(async () => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('limit', '12')
    if (filters.search) params.set('search', filters.search)
    if (filters.brand) params.set('brand', filters.brand)
    if (filters.transmission) params.set('transmission', filters.transmission)
    if (filters.category) params.set('category', filters.category)
    if (filters.minPrice) params.set('minPrice', filters.minPrice)
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
    if (filters.available) params.set('available', filters.available)

    const url = `/api/cars?${params.toString()}`

    try {
      const res = await axios.get(url)
      setCars(res.data.data)
      setMeta(res.data.meta)
    } catch (err) {
      // Retry sekali untuk kasus flaky network / timeout kecil
      try {
        const res = await axios.get(url)
        setCars(res.data.data)
        setMeta(res.data.meta)
      } catch (err2) {
        console.error('Failed to fetch cars:', err2)
        setError('Gagal memuat armada. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    const timeout = setTimeout(fetchCars, 300)
    return () => clearTimeout(timeout)
  }, [fetchCars])

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const handleReset = () => {
    setFilters(defaultFilters)
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />

      {/* Page Header */}
      <div className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-900/60 to-navy-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/5 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 glass border border-brand-500/30 px-4 py-2 rounded-full mb-4">
              <FiGrid className="text-brand-400" size={14} />
              <span className="text-brand-300 text-sm font-medium">Koleksi Armada Kami</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
              Temukan Mobil <span className="gradient-text">Impian</span> Anda
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Pilih dari koleksi armada premium yang siap mengantarkan Anda ke tujuan.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filter */}
          <div className="lg:w-72 flex-shrink-0">
            <CarFilter
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleReset}
              totalResults={meta.total}
            />
          </div>

          {/* Car Grid */}
          <div className="flex-1">
            {/* Results info (desktop) */}
            <div className="hidden lg:flex items-center justify-between mb-6">
              <p className="text-slate-400 text-sm">
                Menampilkan{' '}
                <span className="text-white font-semibold">{cars.length}</span>{' '}
                dari <span className="text-white font-semibold">{meta.total}</span> mobil
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
              </div>
            ) : error ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-white font-bold text-xl mb-2">Armada tidak bisa dimuat</h3>
                <p className="text-slate-400 text-sm mb-6">{error}</p>
                <button
                  onClick={fetchCars}
                  className="btn-secondary text-sm py-2"
                >
                  Coba Lagi
                </button>
              </motion.div>
            ) : cars.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-white font-bold text-xl mb-2">Tidak Ada Mobil</h3>
                <p className="text-slate-400 text-sm mb-6">
                  Tidak ada mobil yang sesuai dengan filter Anda.
                </p>
                <button
                  onClick={handleReset}
                  className="btn-secondary text-sm py-2"
                >
                  Reset Filter
                </button>
              </motion.div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {cars.map((car, i) => (
                    <CarCard key={car._id} car={car} index={i} />
                  ))}
                </div>

                {/* Pagination */}
                {meta.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="w-10 h-10 glass border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <FiChevronLeft size={18} />
                    </button>

                    {[...Array(meta.totalPages)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setPage(i + 1)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          page === i + 1
                            ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30'
                            : 'glass border border-white/10 text-slate-400 hover:text-white hover:border-brand-500/30'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                      disabled={page === meta.totalPages}
                      className="w-10 h-10 glass border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <FiChevronRight size={18} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
