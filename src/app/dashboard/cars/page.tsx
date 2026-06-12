'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiCheck, FiX } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import CarModal from '@/components/CarModal'
import LoadingSpinner, { CardSkeleton } from '@/components/LoadingSpinner'
import { ICar } from '@/lib/types'
import { formatCurrency } from '@/utils/formatCurrency'

export default function DashboardCarsPage() {
  const [cars, setCars] = useState<ICar[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editCar, setEditCar] = useState<ICar | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchCars = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/api/cars?limit=100${search ? `&search=${search}` : ''}`)
      setCars(res.data.data)
    } catch {
      toast.error('Gagal memuat data mobil')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const t = setTimeout(fetchCars, 300)
    return () => clearTimeout(t)
  }, [fetchCars])

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus mobil ini?')) return
    setDeletingId(id)
    try {
      await axios.delete(`/api/cars/${id}`)
      toast.success('Mobil berhasil dihapus')
      fetchCars()
    } catch {
      toast.error('Gagal menghapus mobil')
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (car: ICar) => {
    setEditCar(car)
    setModalOpen(true)
  }

  const handleAdd = () => {
    setEditCar(null)
    setModalOpen(true)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setEditCar(null)
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-white font-black text-2xl mb-1">Kelola Mobil</h1>
          <p className="text-slate-400 text-sm">{cars.length} armada terdaftar</p>
        </div>
        <button
          id="add-car-btn"
          onClick={handleAdd}
          className="btn-primary flex items-center gap-2 self-start sm:self-auto"
        >
          <FiPlus size={18} />
          Tambah Mobil
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        <input
          type="text"
          placeholder="Cari nama atau brand mobil..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-dark pl-10 text-sm"
        />
      </div>

      {/* Table */}
      <div className="glass border border-white/8 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : cars.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-lg mb-4">Belum ada mobil</p>
            <button onClick={handleAdd} className="btn-primary">Tambah Mobil Pertama</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Mobil</th>
                  <th className="text-left px-4 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Kategori</th>
                  <th className="text-left px-4 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell">Transmisi</th>
                  <th className="text-left px-4 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Harga/Hari</th>
                  <th className="text-left px-4 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider hidden sm:table-cell">Status</th>
                  <th className="text-right px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {cars.map((car) => (
                  <motion.tr
                    key={car._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-10 rounded-lg overflow-hidden flex-shrink-0">
                          <Image src={car.image} alt={car.name} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{car.name}</p>
                          <p className="text-slate-500 text-xs">{car.brand} · {car.year}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="glass border border-white/10 text-slate-300 text-xs px-2 py-1 rounded-lg">{car.category}</span>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <span className="text-slate-300 text-sm capitalize">{car.transmission === 'automatic' ? 'Matic' : 'Manual'}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-white font-semibold text-sm">{formatCurrency(car.pricePerDay)}</span>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      {car.available ? (
                        <span className="badge-available"><FiCheck size={11} />Tersedia</span>
                      ) : (
                        <span className="badge-unavailable"><FiX size={11} />Disewa</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(car)}
                          className="w-8 h-8 glass border border-white/10 rounded-lg flex items-center justify-center text-brand-400 hover:border-brand-500/40 transition-all"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(car._id)}
                          disabled={deletingId === car._id}
                          className="w-8 h-8 glass border border-white/10 rounded-lg flex items-center justify-center text-red-400 hover:border-red-500/40 transition-all disabled:opacity-50"
                        >
                          {deletingId === car._id ? <LoadingSpinner size="sm" /> : <FiTrash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <CarModal car={editCar} onClose={handleModalClose} onSuccess={fetchCars} />
      )}
    </div>
  )
}
