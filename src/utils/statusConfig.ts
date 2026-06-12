export interface StatusInfo {
  label: string
  color: string
  next?: string[]
}

export const statusConfig: Record<string, StatusInfo> = {
  pending: {
    label: 'Menunggu',
    color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    next: ['confirmed', 'cancelled'],
  },
  confirmed: {
    label: 'Dikonfirmasi',
    color: 'text-brand-400 bg-brand-400/10 border-brand-400/20',
    next: ['active', 'cancelled'],
  },
  active: {
    label: 'Aktif',
    color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    next: ['completed'],
  },
  completed: {
    label: 'Selesai',
    color: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    next: [],
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'text-red-400 bg-red-400/10 border-red-400/20',
    next: [],
  },
}
