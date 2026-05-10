import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import sharp from 'sharp'
import path from 'path'
import fs from 'fs/promises'
import { randomUUID } from 'crypto'
/**
 * uuid v4 package belum terpasang.
 * Gunakan randomUUID bawaan untuk generate nama file yang unik.
 */

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5MB
const OUTPUT_DIR = 'public/uploads/cars'

function getPublicBaseUrl() {
  // Next.js: NEXT_PUBLIC_BASE_URL opsional. fallback ke localhost agar tetap jalan di dev.
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
}

async function ensureDir(dirPath: string) {
  await fs.mkdir(dirPath, { recursive: true })
}

export async function POST(req: NextRequest) {
  try {
    // Optional: connectDB to ensure env is set; not strictly needed for upload.
    // Keeping connectDB here makes the endpoint fail fast if Mongo config is broken.
    await connectDB()

    const formData = await req.formData()
    const file = formData.get('image')

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'File gambar wajib diunggah (field: image)' },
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
    const outputFilename = `car-${id}.webp`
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
    const publicUrl = `${baseUrl}/uploads/cars/${outputFilename}`

    return NextResponse.json({
      success: true,
      message: 'Upload berhasil',
      data: { url: publicUrl, filename: outputFilename },
    })
  } catch (error) {
    console.error('Upload car-image error:', error)
    return NextResponse.json({ success: false, message: 'Gagal upload gambar' }, { status: 500 })
  }
}
