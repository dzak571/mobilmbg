import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import sharp from 'sharp'
import path from 'path'
import fs from 'fs/promises'
import { randomUUID } from 'crypto'
import Booking from '@/models/Booking'
import { getUserFromRequest } from '@/lib/auth'

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5MB
const OUTPUT_DIR = 'public/uploads/payments'

function getPublicBaseUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
}

async function ensureDir(dirPath: string) {
  await fs.mkdir(dirPath, { recursive: true })
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ success: false, message: 'Tidak terautentikasi' }, { status: 401 })
    }

    await connectDB()

    const booking = await Booking.findById(params.id)
    if (!booking) {
      return NextResponse.json({ success: false, message: 'Booking tidak ditemukan' }, { status: 404 })
    }

    // Hanya pembuat booking atau admin yang bisa mengupload bukti bayar
    if (booking.userId.toString() !== user.userId && user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Akses ditolak' }, { status: 403 })
    }

    const formData = await req.formData()
    const file = formData.get('paymentProof') // field name: paymentProof

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'File bukti pembayaran wajib diunggah (field: paymentProof)' },
        { status: 400 }
      )
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Format gambar tidak didukung. Gunakan JPG/PNG/WebP.' },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    if (arrayBuffer.byteLength > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, message: 'Ukuran file terlalu besar (maks 5MB).' },
        { status: 400 }
      )
    }

    const inputBuffer = Buffer.from(arrayBuffer)
    const id = randomUUID()

    const outputDirAbs = path.join(process.cwd(), OUTPUT_DIR)
    await ensureDir(outputDirAbs)

    // Convert to webp for consistent quality/size
    const outputFilename = `pay-${id}.webp`
    const outputPathAbs = path.join(outputDirAbs, outputFilename)

    const img = sharp(inputBuffer)
    const meta = await img.metadata()

    // Reasonable defaults
    const width = meta?.width && meta.width > 1600 ? 1600 : 1200
    const webpBuffer = await img
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer()

    await fs.writeFile(outputPathAbs, webpBuffer)

    const baseUrl = getPublicBaseUrl().replace(/\/$/, '')
    const publicUrl = `${baseUrl}/uploads/payments/${outputFilename}`

    // Update booking in DB
    booking.paymentProof = publicUrl
    await booking.save()

    return NextResponse.json({
      success: true,
      message: 'Bukti pembayaran berhasil diunggah',
      data: { url: publicUrl, filename: outputFilename },
    })
  } catch (error) {
    console.error('Upload payment-proof error:', error)
    return NextResponse.json({ success: false, message: 'Gagal mengupload bukti pembayaran' }, { status: 500 })
  }
}
