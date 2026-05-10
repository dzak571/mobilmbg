import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Car from '@/models/Car'
import Booking from '@/models/Booking'
import User from '@/models/User'
import { getUserFromRequest } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req)
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()

    const [totalCars, availableCars, totalUsers, totalBookings, bookingsByStatus, recentBookings, revenue] =
      await Promise.all([
        Car.countDocuments(),
        Car.countDocuments({ available: true }),
        User.countDocuments({ role: 'user' }),
        Booking.countDocuments(),
        Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        Booking.find()
          .populate('userId', 'name email')
          .populate('carId', 'name brand image')
          .sort({ createdAt: -1 })
          .limit(5),
        Booking.aggregate([
          { $match: { status: { $in: ['confirmed', 'active', 'completed'] } } },
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]),
      ])

    const statusMap = bookingsByStatus.reduce(
      (acc: Record<string, number>, item: { _id: string; count: number }) => {
        acc[item._id] = item.count
        return acc
      },
      {}
    )

    return NextResponse.json({
      success: true,
      data: {
        totalCars,
        availableCars,
        rentedCars: totalCars - availableCars,
        totalUsers,
        totalBookings,
        totalRevenue: revenue[0]?.total || 0,
        bookingsByStatus: statusMap,
        recentBookings,
      },
    })
  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
