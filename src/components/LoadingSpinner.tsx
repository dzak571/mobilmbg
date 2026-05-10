'use client'

import { motion } from 'framer-motion'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  text?: string
  fullScreen?: boolean
}

export default function LoadingSpinner({
  size = 'md',
  text,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
    xl: 'w-16 h-16 border-4',
  }

  const Spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative">
        <div
          className={`${sizes[size]} rounded-full border-brand-500/20 border-t-brand-500 animate-spin`}
        />
        <div
          className={`absolute inset-0 ${sizes[size]} rounded-full border-gold-500/10 border-b-gold-500/40 animate-spin`}
          style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
        />
      </div>
      {text && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-slate-400 text-sm animate-pulse"
        >
          {text}
        </motion.p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
        {Spinner}
      </div>
    )
  }

  return Spinner
}

export function CardSkeleton() {
  return (
    <div className="glass border border-white/8 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-48 shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-5 shimmer rounded-lg w-3/4" />
        <div className="h-3 shimmer rounded w-full" />
        <div className="h-3 shimmer rounded w-2/3" />
        <div className="grid grid-cols-3 gap-2 py-2">
          <div className="h-8 shimmer rounded-lg" />
          <div className="h-8 shimmer rounded-lg" />
          <div className="h-8 shimmer rounded-lg" />
        </div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-6 shimmer rounded w-1/3" />
          <div className="h-10 shimmer rounded-xl w-1/4" />
        </div>
      </div>
    </div>
  )
}
