'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import axios from 'axios'

export default function CTAButtons() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    axios.get('/api/auth/me')
      .then(() => setIsLoggedIn(true))
      .catch(() => setIsLoggedIn(false))
  }, [])

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <Link href="/cars" className="btn-gold flex items-center justify-center gap-2 text-base">
        Pesan Sekarang <FiArrowRight />
      </Link>
      {!isLoggedIn && (
        <Link href="/register" className="btn-secondary flex items-center justify-center gap-2 text-base">
          Daftar Gratis
        </Link>
      )}
    </div>
  )
}
