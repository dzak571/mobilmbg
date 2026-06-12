import Navbar from '@/components/Navbar'
import HeroSection from '@/components/HeroSection'
import ContactSection from '@/components/ContactSection'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { FiArrowRight, FiCheckCircle, FiSearch, FiCalendar, FiKey } from 'react-icons/fi'

const features = [
  { icon: '🛡️', title: 'Asuransi Lengkap', desc: 'Setiap armada dilengkapi asuransi komprehensif untuk ketenangan perjalanan Anda.' },
  { icon: '⚡', title: 'Booking Instan', desc: 'Reservasi selesai dalam hitungan menit. Tidak perlu antri atau telepon.' },
  { icon: '🚗', title: 'Armada Premium', desc: 'Koleksi mobil dari MPV keluarga hingga SUV mewah, semua terawat dengan baik.' },
  { icon: '📍', title: 'Antar-Jemput', desc: 'Layanan antar jemput ke lokasi Anda. Kami yang datang ke tempat Anda.' },
  { icon: '💰', title: 'Harga Transparan', desc: 'Tidak ada biaya tersembunyi. Semua harga sudah termasuk pajak dan BBM.' },
  { icon: '🕐', title: 'Support 24 Jam', desc: 'Tim customer service kami siap membantu kapan saja, 7 hari seminggu.' },
]

const steps = [
  { step: '01', icon: FiSearch, title: 'Pilih Mobil', desc: 'Browse koleksi armada kami dan pilih yang sesuai kebutuhan dan budget Anda.' },
  { step: '02', icon: FiCalendar, title: 'Tentukan Jadwal', desc: 'Pilih tanggal mulai dan selesai penyewaan. Harga dihitung otomatis.' },
  { step: '03', icon: FiCheckCircle, title: 'Konfirmasi Booking', desc: 'Isi data diri dan konfirmasi pemesanan. Anda akan mendapat notifikasi segera.' },
  { step: '04', icon: FiKey, title: 'Nikmati Perjalanan', desc: 'Ambil kunci dan mulai perjalanan Anda. Selamat menikmati!' },
]

const testimonials = [
  {
    name: 'Budi Santoso',
    role: 'Manager IT – Jakarta',
    avatar: 'BS',
    rating: 5,
    text: 'Pengalaman sewa mobil terbaik! Proses booking cepat, mobil bersih dan terawat. Akan pakai lagi untuk perjalanan bisnis berikutnya.',
  },
  {
    name: 'Siti Rahayu',
    role: 'Ibu Rumah Tangga – Surabaya',
    avatar: 'SR',
    rating: 5,
    text: 'Avanza-nya nyaman banget untuk perjalanan keluarga. Harga juga sesuai yang tertera, tidak ada biaya tersembunyi. Recommended!',
  },
  {
    name: 'Ahmad Fauzi',
    role: 'Pengusaha – Bandung',
    avatar: 'AF',
    rating: 5,
    text: 'Penyewa Alphard untuk acara pernikahan anak. Pelayanannya sangat profesional, tepat waktu, dan mobil dalam kondisi prima.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />

      {/* Hero */}
      <HeroSection />

      {/* Features */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Keunggulan Kami</span>
            <h2 className="section-title">Mengapa Memilih Deli Premier Car Rental?</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Kami hadir untuk memberikan pengalaman rental mobil yang mudah, aman, dan menyenangkan di seluruh Indonesia.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="glass border border-white/8 rounded-2xl p-6 card-hover group"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-white font-bold text-lg mb-2 group-hover:text-brand-300 transition-colors">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-navy-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Cara Kerja</span>
            <h2 className="section-title">Sewa Mobil dalam 4 Langkah</h2>
            <p className="section-subtitle max-w-xl mx-auto">
              Proses yang mudah dan cepat agar Anda bisa segera menikmati perjalanan.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center group">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[60%] w-full h-px bg-gradient-to-r from-brand-500/40 to-transparent z-0" />
                )}
                <div className="relative z-10">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all duration-300 group-hover:-translate-y-1">
                    <s.icon className="text-white" size={28} />
                  </div>
                  <div className="text-brand-400/60 text-xs font-bold mb-2">{s.step}</div>
                  <h3 className="text-white font-bold text-base mb-2">{s.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest mb-3 block">Testimoni</span>
            <h2 className="section-title">Kata Pelanggan Kami</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass border border-white/8 rounded-2xl p-6 card-hover">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <span key={i} className="text-gold-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
                    <span className="text-white text-sm font-bold">{t.avatar}</span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{t.name}</p>
                    <p className="text-slate-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative glass border border-brand-500/20 rounded-3xl p-10 md:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/10 to-navy-700/20 rounded-3xl" />
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-500/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
                Siap Mulai Perjalanan? 🚀
              </h2>
              <p className="text-slate-300 text-lg mb-8 max-w-xl mx-auto">
                Ribuan armada premium menunggu Anda. Pesan sekarang dan dapatkan pengalaman rental mobil terbaik.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/cars" className="btn-gold flex items-center justify-center gap-2 text-base">
                  Pesan Sekarang <FiArrowRight />
                </Link>
                <Link href="/register" className="btn-secondary flex items-center justify-center gap-2 text-base">
                  Daftar Gratis
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactSection />

      <Footer />
    </div>
  )
}
