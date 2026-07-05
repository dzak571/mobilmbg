import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { getUserFromRequest } from '@/lib/auth'

// GET /api/users — Ambil semua pelanggan (admin only)
export async function GET(req: NextRequest) {
  try {
    const currentUser = getUserFromRequest(req)
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''

    const query: Record<string, unknown> = { role: 'user' }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ success: true, data: users })
  } catch (error) {
    console.error('[GET /api/users]', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
