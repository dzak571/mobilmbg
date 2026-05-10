'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi'
import { FaCar } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="relative bg-navy-950 border-t border-white/5 pt-16 pb-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
                <FaCar className="text-white text-lg" />
              </div>
              <span className="text-white font-bold text-xl">
                Drive<span className="text-brand-400">Easy</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              Platform rental mobil premium terpercaya di Indonesia. Armada terawat, harga transparan, pelayanan 24 jam.
            </p>
            <div className="flex gap-3">
              {[
                { icon: FiInstagram, href: '#', label: 'Instagram' },
                { icon: FiFacebook, href: '#', label: 'Facebook' },
                { icon: FiTwitter, href: '#', label: 'Twitter' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 glass border border-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-brand-400 hover:border-brand-500/30 transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Layanan</h4>
            <ul className="space-y-3">
              {[
                { href: '/cars', label: 'Daftar Armada' },
                { href: '/cars?category=MPV', label: 'Rental MPV' },
                { href: '/cars?category=SUV', label: 'Rental SUV' },
                { href: '/cars?category=Premium', label: 'Rental Premium' },
                { href: '/cars?available=true', label: 'Tersedia Sekarang' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 hover:text-brand-400 text-sm transition-colors duration-200 hover:translate-x-1 inline-block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Informasi</h4>
            <ul className="space-y-3">
              {[
                { href: '/#how-it-works', label: 'Cara Pemesanan' },
                { href: '#', label: 'Syarat & Ketentuan' },
                { href: '#', label: 'Kebijakan Privasi' },
                { href: '#', label: 'FAQ' },
                { href: '#', label: 'Blog' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-slate-400 hover:text-brand-400 text-sm transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Hubungi Kami</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-brand-400 mt-0.5 flex-shrink-0" size={15} />
                <span className="text-slate-400 text-sm leading-relaxed">
                  Jl. Sudirman No. 45, Jakarta Pusat, DKI Jakarta 10220
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-brand-400 flex-shrink-0" size={15} />
                <a href="tel:+6282100000000" className="text-slate-400 hover:text-brand-400 text-sm transition-colors">
                  +62 821-0000-0000
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-brand-400 flex-shrink-0" size={15} />
                <a href="mailto:hello@driveeasy.id" className="text-slate-400 hover:text-brand-400 text-sm transition-colors">
                  hello@driveeasy.id
                </a>
              </li>
            </ul>
            <div className="mt-5 glass border border-white/10 rounded-xl p-4">
              <p className="text-emerald-400 text-xs font-semibold mb-1">● Layanan 24/7</p>
              <p className="text-slate-400 text-xs">Kami siap melayani Anda kapan saja dan di mana saja.</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm text-center sm:text-left">
            © {new Date().getFullYear()} DriveEasy. Semua hak dilindungi undang-undang.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-slate-600 text-xs">Metode Pembayaran:</span>
            {['BCA', 'Mandiri', 'BNI', 'GoPay', 'OVO'].map((bank) => (
              <span
                key={bank}
                className="text-xs text-slate-400 glass border border-white/10 px-2 py-1 rounded"
              >
                {bank}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
