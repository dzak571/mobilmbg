import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Deli Premier Car Rental – Rental Mobil Premium Indonesia',
  description:
    'Sewa mobil premium dengan mudah dan terpercaya. Pilihan lengkap dari MPV, SUV, hingga kelas eksekutif. Harga terbaik, armada terawat, pelayanan 24 jam.',
  keywords: 'rental mobil, sewa mobil, rental mobil indonesia, sewa mobil murah, rental mobil jakarta',
  authors: [{ name: 'Deli Premier Car Rental' }],
  openGraph: {
    title: 'Deli Premier Car Rental – Rental Mobil Premium Indonesia',
    description: 'Sewa mobil premium dengan mudah dan terpercaya di seluruh Indonesia.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="bg-navy-950 text-slate-100 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#172B4D',
              color: '#F1F5F9',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            },
            success: {
              iconTheme: { primary: '#10B981', secondary: '#172B4D' },
            },
            error: {
              iconTheme: { primary: '#EF4444', secondary: '#172B4D' },
            },
          }}
        />
      </body>
    </html>
  )
}
