export const APP_NAME = 'Deli Premier Car Rental'
export const APP_TAGLINE = 'Rental Mobil Premium Indonesia'

export const CAR_BRANDS = [
  'Toyota',
  'Honda',
  'Daihatsu',
  'Mitsubishi',
  'Suzuki',
  'Hyundai',
  'Nissan',
  'Isuzu',
  'BMW',
  'Mercedes-Benz',
]

export const CAR_CATEGORIES = ['MPV', 'SUV', 'Sedan', 'Hatchback', 'Van', 'Premium']

export const TRANSMISSION_OPTIONS = [
  { value: 'automatic', label: 'Matic' },
  { value: 'manual', label: 'Manual' },
]

export const FUEL_TYPES = [
  { value: 'bensin', label: 'Bensin' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'listrik', label: 'Listrik' },
]

export const BOOKING_STATUS = {
  pending: { label: 'Menunggu', color: 'yellow' },
  confirmed: { label: 'Dikonfirmasi', color: 'blue' },
  active: { label: 'Aktif', color: 'green' },
  completed: { label: 'Selesai', color: 'gray' },
  cancelled: { label: 'Dibatalkan', color: 'red' },
}

export const PRICE_RANGES = [
  { label: 'Semua Harga', min: 0, max: Infinity },
  { label: 'Di bawah Rp 400rb', min: 0, max: 400000 },
  { label: 'Rp 400rb - Rp 700rb', min: 400000, max: 700000 },
  { label: 'Rp 700rb - Rp 1jt', min: 700000, max: 1000000 },
  { label: 'Di atas Rp 1jt', min: 1000000, max: Infinity },
]
