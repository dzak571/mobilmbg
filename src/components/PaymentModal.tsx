'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiCopy, FiCheck, FiUploadCloud, FiClock } from 'react-icons/fi'
import { formatCurrency } from '@/utils/formatCurrency'
import toast from 'react-hot-toast'
import axios from 'axios'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  bookingId: string
  carName: string
  totalPrice: number
  onConfirmSuccess: (bookingId: string) => void
}

export default function PaymentModal({
  isOpen,
  onClose,
  bookingId,
  carName,
  totalPrice,
  onConfirmSuccess,
}: PaymentModalProps) {
  const [copied, setCopied] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const bankAccount = '821-8308-1067'

  // Cleanup object URL preview to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  if (!isOpen) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(bankAccount)
    setCopied(true)
    toast.success('Nomor rekening berhasil disalin!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setPreviewUrl(URL.createObjectURL(selectedFile))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      toast.error('Silakan unggah bukti transfer terlebih dahulu!')
      return
    }

    const formData = new FormData()
    formData.append('paymentProof', file)

    setIsUploading(true)
    setUploadProgress(0)

    try {
      const res = await axios.post(`/api/bookings/${bookingId}/payment`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || progressEvent.loaded)
          )
          setUploadProgress(percentCompleted)
        },
      })

      if (res.data.success) {
        toast.success('Bukti pembayaran berhasil diunggah! Admin akan memverifikasi secepatnya.')
        onConfirmSuccess(bookingId)
        onClose()
      } else {
        toast.error(res.data.message || 'Gagal mengupload bukti pembayaran')
      }
    } catch (err: any) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Gagal mengupload bukti pembayaran')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md glass-dark border border-white/10 rounded-3xl p-6 shadow-2xl z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-bold text-lg">Detail Pembayaran</h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
            >
              <FiX size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Info Rental */}
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-slate-400 text-xs">Mobil</span>
                <span className="text-white font-semibold text-sm">{carName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs">Total Pembayaran</span>
                <span className="text-brand-400 font-bold text-base">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            {/* Rekening Transfer */}
            <div className="glass border border-white/5 rounded-2xl p-4">
              <p className="text-slate-400 text-xs mb-3">Silakan transfer tepat sesuai nominal ke rekening berikut:</p>
              
              <div className="flex items-center justify-between bg-black/30 px-3 py-2.5 rounded-xl border border-white/5 mb-2">
                <div>
                  <p className="text-white text-xs font-bold">Bank BCA</p>
                  <p className="text-brand-300 font-mono text-sm tracking-wider">{bankAccount}</p>
                  <p className="text-slate-500 text-[10px]">a.n. Deli Premier Car Rental</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-slate-400 hover:text-white p-2 hover:bg-white/5 rounded-lg transition-all"
                >
                  {copied ? <FiCheck className="text-emerald-400" size={16} /> : <FiCopy size={16} />}
                </button>
              </div>
            </div>

            {/* Uploader Bukti Transfer */}
            <div>
              <label className="block text-slate-400 text-xs font-medium mb-2">Unggah Bukti Transfer</label>
              
              {!file ? (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 hover:border-brand-500/30 rounded-2xl p-6 cursor-pointer bg-white/2 hover:bg-white/[0.04] transition-all group">
                  <FiUploadCloud className="text-slate-400 group-hover:text-brand-400 mb-2 transition-colors" size={28} />
                  <span className="text-white text-xs font-semibold">Pilih File Bukti Transfer</span>
                  <span className="text-slate-500 text-[10px] mt-1">Format: JPG, PNG, PDF (Maks. 2MB)</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="glass border border-white/10 rounded-2xl p-3 flex items-center gap-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Pratinjau Bukti"
                      className="w-12 h-12 rounded-lg object-cover border border-white/10 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                      📄
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium truncate">{file.name}</p>
                    <p className="text-slate-500 text-[10px]">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    
                    {/* Progress Bar */}
                    {isUploading && (
                      <div className="w-full bg-white/5 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div
                          className="bg-brand-500 h-full rounded-full transition-all duration-150"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null)
                      setPreviewUrl(null)
                    }}
                    className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-500/10 transition-all flex-shrink-0"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 btn-secondary text-sm py-2.5"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!file || isUploading}
                className={`flex-1 btn-gold text-sm py-2.5 font-bold flex items-center justify-center gap-1.5 ${
                  (!file || isUploading) ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                Konfirmasi <FiClock size={14} />
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
