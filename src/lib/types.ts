export interface IUser {
  _id: string
  name: string
  email: string
  password?: string
  role: 'user' | 'admin'
  createdAt: string
  updatedAt: string
}

export interface ICar {
  _id: string
  name: string
  brand: string
  year: number
  transmission: 'manual' | 'automatic'
  pricePerDay: number
  image: string
  available: boolean
  description: string
  seats: number
  fuelType: 'bensin' | 'diesel' | 'listrik'
  category: 'MPV' | 'SUV' | 'Sedan' | 'Hatchback' | 'Van' | 'Premium'
  createdAt: string
  updatedAt: string
}

export interface IBooking {
  _id: string
  userId: string | IUser
  carId: string | ICar
  startDate: string
  endDate: string
  totalPrice: number
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
  notes?: string
  phoneNumber: string
  deliveryAddress: string
  paymentProof?: string
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  error?: string
}

export interface CarFilters {
  search?: string
  brand?: string
  transmission?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  available?: boolean
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}
