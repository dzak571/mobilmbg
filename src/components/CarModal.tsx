'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiSave } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ICar } from '@/lib/types'
import { CAR_BRANDS, CAR_CATEGORIES } from '@/utils/constants'
import LoadingSpinner from './LoadingSpinner'

interface CarModalProps {
  car?: ICar | null
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = {
  name: '', brand: '', year: new Date().getFullYear(), transmission: 'automatic',
  pricePerDay: 0, image: '', available: true, description: '',
  seats: 7, fuelType: 'bensin', category: 'MPV',
}

export default function CarModal({ car, onClose, onSuccess }: CarModalProps) {
  const [form, setForm] = useState(car ? { ...car } : emptyForm)
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const isEdit = !!car

  useEffect(() => {
    setForm(car ? { ...car } : emptyForm)
    setImageFile(null)
    setImagePreviewUrl(null)
  }, [car])

  // Create and cleanup object URL for image preview to prevent memory leaks
  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile)
      setImagePreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setImagePreviewUrl(null)
    }
  }, [imageFile])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }))
  }

  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, available: e.target.checked }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      let payload = form

      // Upload image if admin selected a new file
      if (imageFile) {
        const fd = new FormData()
        fd.append('image', imageFile)

        const res = await axios.post('/api/upload/car-image', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        const url = res.data?.data?.url as string | undefined
        if (!url) throw new Error('Upload gambar gagal: URL tidak ditemukan')

        payload = { ...payload, image: url }
      }

      if (isEdit) {
        if (!car?._id) throw new Error('ID mobil tidak ditemukan')
        await axios.put(`/api/cars/${car._id}`, payload)
        toast.success('Mobil berhasil diupdate!')
      } else {
        await axios.post('/api/cars', payload)
        toast.success('Mobil berhasil ditambahkan!')
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : 'Gagal menyimpan data'
      toast.error(msg || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'input-dark text-sm'
  const labelClass = 'block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="glass-dark border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <h2 className="text-white font-bold text-xl">
              {isEdit ? 'Edit Mobil' : 'Tambah Mobil Baru'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 glass border border-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <FiX size={16} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nama Mobil</label>
                <input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="cth. Toyota Avanza" required />
              </div>
              <div>
                <label className={labelClass}>Brand</label>
                <select name="brand" value={form.brand} onChange={handleChange} className={inputClass} required>
                  <option value="">Pilih Brand</option>
                  {CAR_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Tahun</label>
                <input name="year" type="number" value={form.year} onChange={handleChange} className={inputClass} min={2000} max={2026} required />
              </div>
              <div>
                <label className={labelClass}>Kategori</label>
                <select name="category" value={form.category} onChange={handleChange} className={inputClass} required>
                  {CAR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Transmisi</label>
                <select name="transmission" value={form.transmission} onChange={handleChange} className={inputClass}>
                  <option value="automatic">Matic</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Bahan Bakar</label>
                <select name="fuelType" value={form.fuelType} onChange={handleChange} className={inputClass}>
                  <option value="bensin">Bensin</option>
                  <option value="diesel">Diesel</option>
                  <option value="listrik">Listrik</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Jumlah Kursi</label>
                <input name="seats" type="number" value={form.seats} onChange={handleChange} className={inputClass} min={2} max={15} required />
              </div>
              <div>
                <label className={labelClass}>Harga / Hari (Rp)</label>
                <input name="pricePerDay" type="number" value={form.pricePerDay} onChange={handleChange} className={inputClass} min={0} step={50000} required />
              </div>
            </div>

            <div>
              <label className={labelClass}>Gambar Mobil</label>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      setImageFile(file)
                    }}
                    className="block w-full text-sm text-slate-200 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand-600 file:text-white file:text-sm cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                  <div className="sm:col-span-1">
                    <p className="text-slate-500 text-xs mb-2">
                      {isEdit ? 'Opsional (untuk ganti gambar).' : 'Wajib untuk tambah mobil.'}
                    </p>
                    <div className="flex flex-col gap-2">
                      {imagePreviewUrl ? (
                        <div className="mt-0 h-32 rounded-xl overflow-hidden border border-white/10">
                          <img
                            src={imagePreviewUrl}
                            alt="Preview upload"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : form.image ? (
                        <div className="mt-0 h-32 rounded-xl overflow-hidden border border-white/10">
                          <img
                            src={form.image}
                            alt="Preview current"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        </div>
                      ) : (
                        <div className="mt-0 h-32 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center text-slate-500 text-xs">
                          Belum ada gambar
                        </div>
                      )}

                      {/* Fallback: still allow URL input by typing */}
                      <div>
                        <label className="block text-slate-300 text-[11px] font-semibold uppercase tracking-wider mb-1">
                          Atau isi URL gambar
                        </label>
                        <input
                          name="image"
                          value={form.image}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="https://images.unsplash.com/..."
                          required={!isEdit}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-1 glass border border-white/10 rounded-xl p-4">
                    <p className="text-white font-semibold text-sm mb-1">Tips kualitas</p>
                    <ul className="text-slate-400 text-xs leading-relaxed space-y-1">
                      <li>• Gunakan gambar ukuran besar (lebih tajam).</li>
                      <li>• Output akan dikonversi ke WebP dan di-resize untuk performa.</li>
                      <li>• Maksimal 5MB per file.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className={labelClass}>Deskripsi</label>
              <textarea name="description" value={form.description} onChange={handleChange} className={`${inputClass} resize-none`} rows={3} placeholder="Deskripsi lengkap mobil..." required />
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="available" name="available" checked={form.available as boolean} onChange={handleCheckbox} className="w-4 h-4 accent-brand-500" />
              <label htmlFor="available" className="text-slate-300 text-sm">Tersedia untuk disewa</label>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 btn-secondary py-3">
                Batal
              </button>
              <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                {loading ? <LoadingSpinner size="sm" /> : <><FiSave size={16} />{isEdit ? 'Update' : 'Simpan'}</>}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
