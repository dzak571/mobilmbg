'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { FiUsers, FiZap, FiDroplet, FiTag, FiArrowRight } from 'react-icons/fi'
import { ICar } from '@/lib/types'
import { formatCurrency } from '@/utils/formatCurrency'

interface CarCardProps {
  car: ICar
  index?: number
}

export default function CarCard({ car, index = 0 }: CarCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group glass border border-white/8 rounded-2xl overflow-hidden card-hover"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={car.image}
          alt={car.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className="glass border border-white/20 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
            {car.category}
          </span>
        </div>

        {/* Availability badge */}
        <div className="absolute top-3 right-3">
          {car.available ? (
            <span className="badge-available">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Tersedia
            </span>
          ) : (
            <span className="badge-unavailable">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
              Disewa
            </span>
          )}
        </div>

        {/* Brand logo area */}
        <div className="absolute bottom-3 left-3">
          <span className="text-white/60 text-xs font-medium">{car.brand}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-3">
          <h3 className="text-white font-bold text-lg leading-tight mb-1 group-hover:text-brand-300 transition-colors">
            {car.name}
          </h3>
          <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{car.description}</p>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="flex items-center gap-1.5 glass rounded-lg px-2 py-1.5">
            <FiUsers className="text-brand-400 flex-shrink-0" size={12} />
            <span className="text-slate-300 text-xs">{car.seats} Kursi</span>
          </div>
          <div className="flex items-center gap-1.5 glass rounded-lg px-2 py-1.5">
            <FiZap className="text-brand-400 flex-shrink-0" size={12} />
            <span className="text-slate-300 text-xs capitalize">
              {car.transmission === 'automatic' ? 'Matic' : 'Manual'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 glass rounded-lg px-2 py-1.5">
            <FiDroplet className="text-brand-400 flex-shrink-0" size={12} />
            <span className="text-slate-300 text-xs capitalize">{car.fuelType}</span>
          </div>
        </div>

        {/* Year */}
        <div className="flex items-center gap-1.5 mb-4">
          <FiTag className="text-slate-500" size={12} />
          <span className="text-slate-500 text-xs">Tahun {car.year}</span>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs mb-0.5">Mulai dari</p>
            <p className="text-white font-bold text-lg leading-none">
              {formatCurrency(car.pricePerDay)}
              <span className="text-slate-400 text-xs font-normal">/hari</span>
            </p>
          </div>

          <Link
            href={`/cars/${car._id}`}
            id={`car-detail-${car._id}`}
            className={`group/btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              car.available
                ? 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg hover:shadow-brand-500/30'
                : 'bg-white/5 text-slate-500 cursor-not-allowed'
            }`}
          >
            {car.available ? (
              <>
                Sewa
                <FiArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
              </>
            ) : (
              'Tidak Tersedia'
            )}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
