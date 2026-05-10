import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Car from '@/models/Car'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    const car = await Car.findById(params.id)
    if (!car) {
      return NextResponse.json(
        { success: false, message: 'Mobil tidak ditemukan' },
        { status: 404 }
      )
    }
    return NextResponse.json({ success: true, data: car })
  } catch (error) {
    console.error('Get car error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(req)
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()
    const body = await req.json()
    const car = await Car.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!car) {
      return NextResponse.json(
        { success: false, message: 'Mobil tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, message: 'Mobil berhasil diupdate', data: car })
  } catch (error) {
    console.error('Update car error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(req)
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    await connectDB()
    const car = await Car.findByIdAndDelete(params.id)

    if (!car) {
      return NextResponse.json(
        { success: false, message: 'Mobil tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, message: 'Mobil berhasil dihapus' })
  } catch (error) {
    console.error('Delete car error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
