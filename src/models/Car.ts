import mongoose, { Document, Model, Schema } from 'mongoose'

export interface ICarDocument extends Document {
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
  createdAt: Date
  updatedAt: Date
}

const CarSchema = new Schema<ICarDocument>(
  {
    name: {
      type: String,
      required: [true, 'Nama mobil wajib diisi'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand wajib diisi'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Tahun wajib diisi'],
      min: [2000, 'Tahun minimal 2000'],
      max: [new Date().getFullYear() + 1, 'Tahun tidak valid'],
    },
    transmission: {
      type: String,
      enum: ['manual', 'automatic'],
      required: [true, 'Transmisi wajib diisi'],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Harga sewa per hari wajib diisi'],
      min: [0, 'Harga tidak boleh negatif'],
    },
    image: {
      type: String,
      required: [true, 'Gambar wajib diisi'],
    },
    available: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      required: [true, 'Deskripsi wajib diisi'],
      trim: true,
    },
    seats: {
      type: Number,
      required: [true, 'Jumlah kursi wajib diisi'],
      min: 2,
      max: 20,
    },
    fuelType: {
      type: String,
      enum: ['bensin', 'diesel', 'listrik'],
      default: 'bensin',
    },
    category: {
      type: String,
      enum: ['MPV', 'SUV', 'Sedan', 'Hatchback', 'Van', 'Premium'],
      required: [true, 'Kategori wajib diisi'],
    },
  },
  {
    timestamps: true,
  }
)

CarSchema.index({ name: 'text', brand: 'text', description: 'text' })
CarSchema.index({ brand: 1 })
CarSchema.index({ available: 1 })
CarSchema.index({ pricePerDay: 1 })
CarSchema.index({ category: 1 })

const Car: Model<ICarDocument> =
  mongoose.models.Car || mongoose.model<ICarDocument>('Car', CarSchema)

export default Car
