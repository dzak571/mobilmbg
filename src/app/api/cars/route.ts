import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Car from '@/models/Car'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(req.url)

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const search = searchParams.get('search') || ''
    const brand = searchParams.get('brand') || ''
    const transmission = searchParams.get('transmission') || ''
    const category = searchParams.get('category') || ''
    const minPrice = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : 0
    const maxPrice = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : Infinity
    const available = searchParams.get('available')

    const query: Record<string, unknown> = {}

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ]
    }

    if (brand) query.brand = { $regex: brand, $options: 'i' }
    if (transmission) query.transmission = transmission
    if (category) query.category = category
    if (available === 'true') query.available = true
    if (available === 'false') query.available = false

    if (minPrice > 0 || maxPrice < Infinity) {
      query.pricePerDay = {}
      if (minPrice > 0) (query.pricePerDay as Record<string, number>).$gte = minPrice
      if (maxPrice < Infinity) (query.pricePerDay as Record<string, number>).$lte = maxPrice
    }

    const skip = (page - 1) * limit
    const total = await Car.countDocuments(query)
    const cars = await Car.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const normalizedCars = cars.map((car) => {
      const carData = car.toObject()
      if (carData.name.toLowerCase().includes('innova')) {
        carData.image = '/image/innova.png'
      }
      return carData
    })

    return NextResponse.json({
      success: true,
      data: normalizedCars,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get cars error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req)
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak' },
        { status: 403 }
      )
    }

    await connectDB()
    const body = await req.json()

    const car = await Car.create(body)
    return NextResponse.json(
      { success: true, message: 'Mobil berhasil ditambahkan', data: car },
      { status: 201 }
    )
  } catch (error: unknown) {
    console.error('Create car error:', error)
    const msg = error instanceof Error ? error.message : 'Terjadi kesalahan server'
    return NextResponse.json({ success: false, message: msg }, { status: 500 })
  }
}
