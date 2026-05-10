import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Booking from '@/models/Booking'
import Car from '@/models/Car'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(req)
    if (!user) return NextResponse.json({ success: false, message: 'Tidak terautentikasi' }, { status: 401 })

    await connectDB()
    const booking = await Booking.findById(params.id)
      .populate('userId', 'name email')
      .populate('carId', 'name brand image pricePerDay transmission seats')

    if (!booking) return NextResponse.json({ success: false, message: 'Booking tidak ditemukan' }, { status: 404 })

    if (user.role !== 'admin' && booking.userId.toString() !== user.userId) {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: booking })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(req)
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()
    const { status } = await req.json()

    const booking = await Booking.findByIdAndUpdate(
      params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('carId', 'name brand')

    if (!booking) return NextResponse.json({ success: false, message: 'Booking tidak ditemukan' }, { status: 404 })

    if (status === 'completed' || status === 'cancelled') {
      await Car.findByIdAndUpdate(booking.carId, { available: true })
    }

    return NextResponse.json({ success: true, message: 'Status booking diupdate', data: booking })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(req)
    if (!user) return NextResponse.json({ success: false, message: 'Tidak terautentikasi' }, { status: 401 })

    await connectDB()
    const booking = await Booking.findById(params.id)
    if (!booking) return NextResponse.json({ success: false, message: 'Booking tidak ditemukan' }, { status: 404 })

    if (user.role !== 'admin' && booking.userId.toString() !== user.userId) {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    if (booking.status === 'pending' || booking.status === 'confirmed') {
      await Car.findByIdAndUpdate(booking.carId, { available: true })
    }

    await Booking.findByIdAndDelete(params.id)
    return NextResponse.json({ success: true, message: 'Booking berhasil dihapus' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
