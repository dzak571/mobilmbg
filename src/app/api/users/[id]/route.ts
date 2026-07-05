import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { getUserFromRequest } from '@/lib/auth'
import bcrypt from 'bcryptjs'

// DELETE /api/users/[id] — Hapus pelanggan (admin only)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const currentUser = getUserFromRequest(req)
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()

    const user = await User.findById(params.id)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Pelanggan tidak ditemukan' }, { status: 404 })
    }

    if (user.role === 'admin') {
      return NextResponse.json({ success: false, message: 'Tidak dapat menghapus akun admin' }, { status: 400 })
    }

    await User.findByIdAndDelete(params.id)

    return NextResponse.json({ success: true, message: 'Pelanggan berhasil dihapus' })
  } catch (error) {
    console.error('[DELETE /api/users/[id]]', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// PATCH /api/users/[id] — Reset password pelanggan (admin only)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const currentUser = getUserFromRequest(req)
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    const body = await req.json()
    const { newPassword } = body

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password baru minimal 6 karakter' },
        { status: 400 }
      )
    }

    await connectDB()

    const user = await User.findById(params.id)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Pelanggan tidak ditemukan' }, { status: 404 })
    }

    if (user.role === 'admin') {
      return NextResponse.json({ success: false, message: 'Tidak dapat mereset password admin' }, { status: 400 })
    }

    const salt = await bcrypt.genSalt(12)
    const hashedPassword = await bcrypt.hash(newPassword, salt)

    await User.findByIdAndUpdate(params.id, { password: hashedPassword })

    return NextResponse.json({ success: true, message: 'Password berhasil direset' })
  } catch (error) {
    console.error('[PATCH /api/users/[id]]', error)
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
