'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { FiArrowRight, FiStar, FiShield, FiClock } from 'react-icons/fi'
import axios from 'axios'

const stats = [
  { label: 'Armada Tersedia', value: '50+' },
  { label: 'Pelanggan Puas', value: '10K+' },
  { label: 'Kota Layanan', value: '20+' },
  { label: 'Tahun Berpengalaman', value: '8+' },
]

const badges = [
  { icon: FiStar, text: 'Rating 4.9/5' },
  { icon: FiShield, text: 'Asuransi Lengkap' },
  { icon: FiClock, text: 'Layanan 24 Jam' },
]

export default function HeroSection() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    axios.get('/api/auth/me')
      .then(() => setIsLoggedIn(true))
      .catch(() => setIsLoggedIn(false))
  }, [])

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1920&q=85"
          alt="Premium car rental background"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-transparent to-navy-950" />
      </div>

      {/* Animated particles */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-brand-400 rounded-full opacity-30"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
  
      <div className="max-w-3xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 glass border border-brand-500/30 px-4 py-2 rounded-full mb-6"
          >
            <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            <span className="text-brand-300 text-sm font-medium">
              #1 Platform Rental Mobil Premium Indonesia
            </span>
          </motion.div>

          {/* Headline */}

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6"
          >
            Sewa Mobil{' '}
            <span className="gradient-text">Premium</span>
            <br />
            Tanpa Ribet
          </motion.h1>

          {/* Subheadline */}

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-slate-300 text-lg sm:text-xl mb-8 leading-relaxed max-w-2xl"
          >
            Pilih dari ratusan armada premium, pesan dalam hitungan menit.
            Armada terawat, harga transparan, dan driver berpengalaman siap melayani Anda.
          </motion.p>

          {/* Badges */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-wrap gap-3 mb-10"
          >
            {badges.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2 glass border border-white/10 px-3 py-1.5 rounded-full"
              >
                <Icon className="text-brand-400" size={13} />
                <span className="text-slate-300 text-xs font-medium">{text}</span>
              </div>
            ))}
          </motion.div>

          {/* CTA Buttons */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              href="/cars"
              id="hero-cta-browse"
              className="btn-gold flex items-center justify-center gap-2 text-base"
            >
              Lihat Armada
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            {!isLoggedIn && (
              <Link
                href="/register"
                id="hero-cta-register"
                className="btn-secondary flex items-center justify-center gap-2 text-base"
              >
                Daftar Gratis
              </Link>
            )}
          </motion.div>
        </div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="glass border border-white/10 rounded-2xl p-4 text-center">
              <div className="text-2xl sm:text-3xl font-black gradient-text-blue mb-1">{stat.value}</div>
              <div className="text-slate-400 text-xs sm:text-sm">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-navy-950 to-transparent z-10" />
    </section>
  )
}
