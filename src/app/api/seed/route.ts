import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Car from '@/models/Car'
import User from '@/models/User'

const seedCars = [
  {
    name: 'Toyota Avanza',
    brand: 'Toyota',
    year: 2023,
    transmission: 'manual',
    pricePerDay: 350000,
    image: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80',
    available: true,
    description: 'Toyota Avanza adalah MPV andalan keluarga Indonesia yang nyaman dan ekonomis. Dilengkapi dengan kapasitas 7 penumpang, AC yang sejuk, dan konsumsi BBM yang efisien. Cocok untuk perjalanan keluarga maupun bisnis.',
    seats: 7,
    fuelType: 'bensin',
    category: 'MPV',
  },
  {
    name: 'Toyota Innova Reborn',
    brand: 'Toyota',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 550000,
    image: 'https://images.unsplash.com/photo-1551830820-8f5aba76e4e1?w=800&q=80',
    available: true,
    description: 'Toyota Innova Reborn hadir dengan desain premium dan performa tangguh. MPV 7 penumpang ini menawarkan kenyamanan kelas atas dengan mesin diesel yang bertenaga dan fitur keselamatan lengkap.',
    seats: 7,
    fuelType: 'diesel',
    category: 'MPV',
  },
  {
    name: 'Toyota Fortuner',
    brand: 'Toyota',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 850000,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
    available: true,
    description: 'Toyota Fortuner adalah SUV tangguh dengan kemampuan off-road yang luar biasa. Dilengkapi mesin diesel 2.8L, suspensi kokoh, dan interior mewah. Ideal untuk petualangan maupun keperluan eksekutif.',
    seats: 7,
    fuelType: 'diesel',
    category: 'SUV',
  },
  {
    name: 'Honda Brio',
    brand: 'Honda',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 300000,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80',
    available: true,
    description: 'Honda Brio adalah hatchback kompak yang lincah dan bahan bakar efisien. Sangat cocok untuk perjalanan di kota dengan ruang parkir terbatas. Interior modern dengan fitur hiburan lengkap.',
    seats: 5,
    fuelType: 'bensin',
    category: 'Hatchback',
  },
  {
    name: 'Honda HR-V',
    brand: 'Honda',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 500000,
    image: 'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=800&q=80',
    available: true,
    description: 'Honda HR-V adalah SUV premium dengan desain sporty dan teknologi terkini. Dilengkapi Honda Sensing, turbocharged engine, dan interior luas dengan panoramic sunroof yang memukau.',
    seats: 5,
    fuelType: 'bensin',
    category: 'SUV',
  },
  {
    name: 'Daihatsu Xenia',
    brand: 'Daihatsu',
    year: 2022,
    transmission: 'manual',
    pricePerDay: 320000,
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80',
    available: true,
    description: 'Daihatsu Xenia adalah MPV keluarga yang terjangkau dengan kapasitas 7 penumpang. Ekonomis, mudah dikendarai, dan perawatan yang terjangkau. Pilihan tepat untuk keluarga muda Indonesia.',
    seats: 7,
    fuelType: 'bensin',
    category: 'MPV',
  },
  {
    name: 'Mitsubishi Pajero Sport',
    brand: 'Mitsubishi',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 950000,
    image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80',
    available: true,
    description: 'Mitsubishi Pajero Sport adalah SUV premium dengan kemampuan 4WD yang handal. Mesin MIVEC 2.4L diesel memberikan tenaga besar dengan efisiensi optimal. Interior premium dengan 7 kursi nyaman.',
    seats: 7,
    fuelType: 'diesel',
    category: 'SUV',
  },
  {
    name: 'Suzuki Ertiga',
    brand: 'Suzuki',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 380000,
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80',
    available: true,
    description: 'Suzuki Ertiga adalah MPV 7 penumpang yang stylish dan hemat bahan bakar. Dibekali teknologi SHVS (Smart Hybrid Vehicle by Suzuki) yang canggih, memberikan pengalaman berkendara yang menyenangkan.',
    seats: 7,
    fuelType: 'bensin',
    category: 'MPV',
  },
  {
    name: 'Toyota Alphard',
    brand: 'Toyota',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 1500000,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
    available: true,
    description: 'Toyota Alphard adalah van premium kelas eksekutif yang menawarkan kemewahan tak tertandingi. Dilengkapi captain seat mewah, sistem hiburan premium, dan berbagai fitur canggih. Pilihan sempurna untuk perjalanan VIP.',
    seats: 7,
    fuelType: 'bensin',
    category: 'Premium',
  },
  {
    name: 'Hyundai Stargazer',
    brand: 'Hyundai',
    year: 2023,
    transmission: 'automatic',
    pricePerDay: 450000,
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80',
    available: true,
    description: 'Hyundai Stargazer adalah MPV modern dengan desain futuristik dan teknologi terkini. Dilengkapi layar infotainment besar, fitur ADAS lengkap, dan kabin yang luas untuk 7 penumpang.',
    seats: 7,
    fuelType: 'bensin',
    category: 'MPV',
  },
]

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const secret = searchParams.get('secret')

    if (secret !== 'seed_secret_2024') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    await Car.deleteMany({})
    const cars = await Car.insertMany(seedCars)

    const adminEmail = 'admin@driveeasy.id'
    const adminPassword = 'admin123'

    // Biar selalu konsisten, reset admin saat seed.
    await User.deleteOne({ email: adminEmail })
    await User.create({
      name: 'Admin DriveEasy',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    })

    return NextResponse.json({
      success: true,
      message: `Berhasil menambahkan ${cars.length} mobil dan akun admin`,
      data: {
        carsAdded: cars.length,
        adminEmail: 'admin@driveeasy.id',
        adminPassword: 'admin123',
      },
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ success: false, message: 'Seed gagal' }, { status: 500 })
  }
}
