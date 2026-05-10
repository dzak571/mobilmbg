'use client'

import { motion } from 'framer-motion'
import { IconType } from 'react-icons'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: IconType
  color?: 'blue' | 'gold' | 'green' | 'red' | 'purple'
  index?: number
}

const colorMap = {
  blue: {
    bg: 'from-brand-500/20 to-brand-700/10',
    icon: 'bg-brand-500/20 text-brand-400',
    value: 'text-brand-300',
    glow: 'stat-glow-blue',
    border: 'border-brand-500/20',
  },
  gold: {
    bg: 'from-gold-500/20 to-gold-600/10',
    icon: 'bg-gold-500/20 text-gold-400',
    value: 'text-gold-300',
    glow: 'stat-glow-gold',
    border: 'border-gold-500/20',
  },
  green: {
    bg: 'from-emerald-500/20 to-emerald-700/10',
    icon: 'bg-emerald-500/20 text-emerald-400',
    value: 'text-emerald-300',
    glow: 'stat-glow-green',
    border: 'border-emerald-500/20',
  },
  red: {
    bg: 'from-red-500/20 to-red-700/10',
    icon: 'bg-red-500/20 text-red-400',
    value: 'text-red-300',
    glow: '',
    border: 'border-red-500/20',
  },
  purple: {
    bg: 'from-purple-500/20 to-purple-700/10',
    icon: 'bg-purple-500/20 text-purple-400',
    value: 'text-purple-300',
    glow: '',
    border: 'border-purple-500/20',
  },
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  index = 0,
}: StatsCardProps) {
  const colors = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`relative glass border ${colors.border} rounded-2xl p-6 overflow-hidden ${colors.glow}`}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-40 rounded-2xl`} />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
          <p className={`text-3xl font-black ${colors.value} mb-1`}>{value}</p>
          {subtitle && (
            <p className="text-slate-500 text-xs">{subtitle}</p>
          )}
        </div>
        <div className={`w-12 h-12 ${colors.icon} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <Icon size={22} />
        </div>
      </div>
    </motion.div>
  )
}
