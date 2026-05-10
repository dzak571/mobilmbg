import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Booking from '@/models/Booking'
import Car from '@/models/Car'
import { getUserFromRequest } from '@/lib/auth'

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
  try {
    const user = getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Silakan login terlebih dahulu' }, { status: 401 })
    }

    await connectDB()
    const { carId, startDate, endDate, notes } = await req.json()

    if (!carId || !startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: 'CarId, startDate, dan endDate wajib diisi' },
        { status: 400 }
      )
    }

    const car = await Car.findById(carId)
    if (!car) {
      return NextResponse.json({ success: false, message: 'Mobil tidak ditemukan' }, { status: 404 })
    }

    if (!car.available) {
      return NextResponse.json({ success: false, message: 'Mobil tidak tersedia saat ini' }, { status: 400 })
    }

    const start = new Date(startDate)
    const end = new Date(endDate)
    if (end <= start) {
      return NextResponse.json(
        { success: false, message: 'Tanggal selesai harus setelah tanggal mulai' },
        { status: 400 }
      )
    }

    // Cegah booking yang bertabrakan (overlap booking)
    // Overlap rule: existing.startDate < newEnd && existing.endDate > newStart
    const conflictingBooking = await Booking.findOne({
      carId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      startDate: { $lt: end },
      endDate: { $gt: start },
    })

    if (conflictingBooking) {
      return NextResponse.json(
        {
          success: false,
          message: 'Tanggal yang dipilih tidak tersedia (bertabrakan dengan booking lain)',
        },
        { status: 400 }
      )
    }

    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const totalPrice = days * car.pricePerDay

    const booking = await Booking.create({
      userId: user.userId,
      carId,
      startDate: start,
      endDate: end,
      totalPrice,
      status: 'pending',
      notes,
    })

    await Car.findByIdAndUpdate(carId, { available: false })

    const populated = await booking.populate([
      { path: 'userId', select: 'name email' },
      { path: 'carId', select: 'name brand image pricePerDay' },
    ])

    return NextResponse.json(
      { success: true, message: 'Booking berhasil dibuat', data: populated },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create booking error:', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
