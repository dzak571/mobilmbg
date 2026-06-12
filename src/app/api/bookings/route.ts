import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Booking from '@/models/Booking'
import Car from '@/models/Car'
import { getUserFromRequest } from '@/lib/auth'
import mongoose from 'mongoose'

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Tidak terautentikasi' }, { status: 401 })
    }

    await connectDB()
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status') || ''

    const query: Record<string, unknown> = {}
    if (user.role !== 'admin') {
      query.userId = user.userId
    }
    if (status) query.status = status

    const skip = (page - 1) * limit
    const total = await Booking.countDocuments(query)
    const bookings = await Booking.find(query)
      .populate('userId', 'name email')
      .populate('carId', 'name brand image pricePerDay')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    return NextResponse.json({
      success: true,
      data: bookings,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Get bookings error:', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await mongoose.startSession()
  try {
    const user = getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Silakan login terlebih dahulu' }, { status: 401 })
    }

    await connectDB()

    const body: unknown = await req.json().catch(() => null)
    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      !('carId' in body) ||
      !('startDate' in body) ||
      !('endDate' in body)
    ) {
      return NextResponse.json(
        { success: false, message: 'CarId, startDate, dan endDate wajib diisi' },
        { status: 400 }
      )
    }

    const carId = (body as { carId?: unknown }).carId
    const startDate = (body as { startDate?: unknown }).startDate
    const endDate = (body as { endDate?: unknown }).endDate
    const notes = (body as { notes?: unknown }).notes
    const phoneNumber = (body as { phoneNumber?: unknown }).phoneNumber
    const deliveryAddress = (body as { deliveryAddress?: unknown }).deliveryAddress

    if (typeof carId !== 'string' || typeof startDate !== 'string' || typeof endDate !== 'string') {
      return NextResponse.json(
        { success: false, message: 'CarId, startDate, dan endDate wajib diisi' },
        { status: 400 }
      )
    }
    if (notes !== undefined && typeof notes !== 'string') {
      return NextResponse.json({ success: false, message: 'Notes harus berupa teks' }, { status: 400 })
    }
    if (!phoneNumber || typeof phoneNumber !== 'string' || phoneNumber.trim() === '') {
      return NextResponse.json({ success: false, message: 'Nomor telepon wajib diisi' }, { status: 400 })
    }
    if (!deliveryAddress || typeof deliveryAddress !== 'string' || deliveryAddress.trim() === '') {
      return NextResponse.json({ success: false, message: 'Alamat pengantaran wajib diisi' }, { status: 400 })
    }

    const start = new Date(startDate)
    const end = new Date(endDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json({ success: false, message: 'Format tanggal tidak valid' }, { status: 400 })
    }

    if (end <= start) {
      return NextResponse.json(
        { success: false, message: 'Tanggal selesai harus setelah tanggal mulai' },
        { status: 400 }
      )
    }

    const car = await Car.findById(carId).session(session)
    if (!car) {
      return NextResponse.json({ success: false, message: 'Mobil tidak ditemukan' }, { status: 404 })
    }

    // IMPORTANT: availability check saja tidak cukup tanpa transaksi.
    // Di bawah ini, kita pastikan overlap check + create booking berjalan atomik.
    if (!car.available) {
      return NextResponse.json({ success: false, message: 'Mobil tidak tersedia saat ini' }, { status: 400 })
    }

    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const totalPrice = days * car.pricePerDay

    // Atomik:
    // - Cari apakah ada booking yang overlap pada carId dan rentang tanggal yang sama
    // - Jika aman, buat booking baru
    // - Update available car menjadi false
    //
    // Dengan transaction, jika dua request masuk bersamaan:
    // request kedua akan ikut menunggu/berkonflik dan tidak akan “melewati overlap check”
    // secara simultan seperti sebelumnya.
    await session.withTransaction(async () => {
      const conflictingBooking = await Booking.findOne({
        carId,
        status: { $in: ['pending', 'confirmed', 'active'] },
        startDate: { $lt: end },
        endDate: { $gt: start },
      }).session(session)

      if (conflictingBooking) {
        // Lempar error agar transaction abort dan masuk ke catch di luar.
        const conflictError = new Error('BOOKING_CONFLICT')
        ;(conflictError as { code?: string }).code = 'BOOKING_CONFLICT'
        throw conflictError
      }

      const booking = await Booking.create(
        [
          {
            userId: user.userId,
            carId,
            startDate: start,
            endDate: end,
            totalPrice,
            status: 'pending',
            notes,
            phoneNumber: phoneNumber.trim(),
            deliveryAddress: deliveryAddress.trim(),
          },
        ],
        { session }
      )

      // booking[0] karena create dengan array
      const createdBooking = booking[0]
      if (!createdBooking) {
        throw new Error('BOOKING_CREATE_FAILED')
      }

      // Update ketersediaan mobil setelah booking berhasil dibuat
      await Car.findByIdAndUpdate(
        carId,
        { available: false },
        { session, new: true }
      )

      // Populate dilakukan di luar withTransaction agar tidak menambah beban waktu holding transaction.
    })

    // populate dilakukan setelah transaksi sukses
    // Cari booking terbaru milik user untuk interval yang sama (menghindari menyimpan state booking di transaction closure).
    const createdBooking = await Booking.findOne({
      userId: user.userId,
      carId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: 'pending',
    })
      .sort({ createdAt: -1 })
      .populate([
        { path: 'userId', select: 'name email' },
        { path: 'carId', select: 'name brand image pricePerDay' },
      ])

    if (!createdBooking) {
      return NextResponse.json(
        { success: false, message: 'Booking gagal dibuat (silakan coba lagi)' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { success: true, message: 'Booking berhasil dibuat', data: createdBooking },
      { status: 201 }
    )
  } catch (error: unknown) {
    // Jika konflik terjadi, transaction akan abort
    if (error instanceof Error && (error as { code?: string }).code === 'BOOKING_CONFLICT') {
      return NextResponse.json(
        { success: false, message: 'Tanggal yang dipilih tidak tersedia (bertabrakan dengan booking lain)' },
        { status: 409 }
      )
    }

    console.error('Create booking error:', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  } finally {
    session.endSession()
  }
}
