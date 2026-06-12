'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiPhone, FiMail, FiMapPin, FiSend } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  })
  const [sending, setSending] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Semua kolom wajib diisi!')
      return
    }

    setSending(true)
    // Simulasi pengiriman pesan agar sederhana dan mudah dijelaskan ke dosen
    setTimeout(() => {
      toast.success('Pesan Anda berhasil dikirim! Kami akan menghubungi Anda segera.')
      setFormData({ name: '', email: '', message: '' })
      setSending(false)
    }, 1000)
  }

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-navy-950">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-14">
          <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Hubungi Kami</span>
          <h2 className="section-title">Ada Pertanyaan? Hubungi Kontak Kami</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Tim kami siap membantu Anda memberikan informasi layanan sewa mobil terbaik.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          {/* Info & Map */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass border border-white/8 rounded-2xl p-5 text-center">
                <div className="w-10 h-10 bg-brand-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <FiPhone className="text-brand-400" size={18} />
                </div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-1">Telepon</h4>
                <a href="tel:+6282183081067" className="text-slate-300 text-sm hover:text-brand-400 transition-colors block truncate">
                  +62 821-8308-1067
                </a>
              </div>

              <div className="glass border border-white/8 rounded-2xl p-5 text-center">
                <div className="w-10 h-10 bg-brand-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <FiMail className="text-brand-400" size={18} />
                </div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-1">Email</h4>
                <a href="mailto:DeliPremierCar@gmail.com" className="text-slate-300 text-sm hover:text-brand-400 transition-colors block truncate">
                  DeliPremierCar@gmail.com
                </a>
              </div>

              <div className="glass border border-white/8 rounded-2xl p-5 text-center">
                <div className="w-10 h-10 bg-brand-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <FiMapPin className="text-brand-400" size={18} />
                </div>
                <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-1">Lokasi</h4>
                <p className="text-slate-300 text-xs line-clamp-2">
                  Jl. Balai Kota, Medan Barat, Kota Medan, Sumatera Utara
                </p>
              </div>
            </div>

            {/* Embedded Google Map Styled in Dark Mode via CSS Filter */}
            <div className="glass border border-white/8 rounded-2xl overflow-hidden h-[280px] relative">
              <iframe
                title="Peta Lokasi"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3982.584507452882!2d98.66377087591564!3d3.5951880504760063!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30312f7e8b8b8b8b%3A0x1a1a1a1a1a1a1a1a!2sLapangan%20Merdeka%20Medan!5e0!3m2!1sid!2sid!4v1700000000001!5m2!1sid!2sid"
                className="w-full h-full border-0 grayscale invert contrast-[90%]"
                allowFullScreen={false}
                loading="lazy"
              />
            </div>
          </div>

          {/* Form */}
          <div className="glass border border-white/8 rounded-2xl p-8 flex flex-col justify-center">
            <h3 className="text-white font-bold text-xl mb-6">Kirim Pesan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-slate-400 text-xs font-medium mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  id="contact-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Masukkan nama Anda"
                  className="input-dark w-full text-sm py-2.5"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-slate-400 text-xs font-medium mb-1.5">Alamat Email</label>
                <input
                  type="email"
                  id="contact-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="input-dark w-full text-sm py-2.5"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-slate-400 text-xs font-medium mb-1.5">Pesan Anda</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tulis pertanyaan Anda di sini..."
                  className="input-dark w-full text-sm py-2.5"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="btn-gold w-full flex items-center justify-center gap-2 mt-4 text-sm py-2.5 font-bold"
              >
                {sending ? 'Mengirim...' : (
                  <>
                    Kirim Pesan <FiSend size={14} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
