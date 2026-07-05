import mongoose, { Document, Model, Schema } from 'mongoose'

export interface IBookingDocument extends Document {
  userId: mongoose.Types.ObjectId
  carId: mongoose.Types.ObjectId
  startDate: Date
  endDate: Date
  totalPrice: number
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
  notes?: string
  phoneNumber: string
  deliveryAddress: string
  paymentProof?: string
  createdAt: Date
  updatedAt: Date
}

const BookingSchema = new Schema<IBookingDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID wajib diisi'],
    },
    carId: {
      type: Schema.Types.ObjectId,
      ref: 'Car',
      required: [true, 'Car ID wajib diisi'],
    },
    startDate: {
      type: Date,
      required: [true, 'Tanggal mulai wajib diisi'],
    },
    endDate: {
      type: Date,
      required: [true, 'Tanggal selesai wajib diisi'],
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total harga wajib diisi'],
      min: [0, 'Total harga tidak boleh negatif'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Nomor telepon wajib diisi'],
      trim: true,
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Alamat pengantaran wajib diisi'],
      trim: true,
    },
    paymentProof: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
)

BookingSchema.index({ userId: 1 })
BookingSchema.index({ carId: 1 })
BookingSchema.index({ status: 1 })
BookingSchema.index({ startDate: 1, endDate: 1 })

const Booking: Model<IBookingDocument> =
  mongoose.models.Booking || mongoose.model<IBookingDocument>('Booking', BookingSchema)

export default Booking
