'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const { data: session, status } = useSession()
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]')
      const total = cart.reduce((sum: number, item: any) => sum + item.quantity, 0)
      setCartCount(total)
    }

    updateCartCount()
    window.addEventListener('cartUpdated', updateCartCount)
    return () => window.removeEventListener('cartUpdated', updateCartCount)
  }, [])

  return (
    <nav className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo Section */}
          <div className="flex-shrink-0 flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e3a8a] to-[#312e81] shadow-lg shadow-blue-900/20 relative overflow-hidden group-hover:scale-105 transition-transform duration-300 border border-white/20">
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white relative z-10">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                  <path d="M8 7h8" />
                  <path d="M8 11h8" />
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Book<span className="text-[#1e3a8a]">Store.</span>
              </span>
            </Link>
          </div>

          {/* Menu Section */}
          <div className="flex space-x-2 lg:space-x-4 items-center">
            
            <Link href="/about" className="text-gray-600 hover:text-[#1e3a8a] px-3 py-2 text-sm font-semibold transition-colors hidden md:block">
              About
            </Link>
            <Link href="/contact" className="text-gray-600 hover:text-[#1e3a8a] px-3 py-2 text-sm font-semibold transition-colors hidden md:block">
              Contact
            </Link>

            {/* Tombol Keranjang */}
            <Link href="/cart" className="relative p-2 text-gray-600 hover:text-[#1e3a8a] transition-colors ml-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {status === 'loading' ? (
              <div className="w-24 h-10 bg-gray-200/50 animate-pulse rounded-xl"></div>
            ) : session ? (
              <>
                {/* Tombol Khusus Admin */}
                {session.user?.role === 'ADMIN' && (
                  <Link 
                    href="/admin" 
                    className="bg-indigo-50 text-[#1e3a8a] hover:bg-indigo-100 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 border border-indigo-100 hidden md:block ml-2"
                  >
                    Dashboard Admin
                  </Link>
                )}
                
                {/* Tampilkan Nama User (Bukan Tombol Logout) */}
                <Link href={session.user?.role === 'ADMIN' ? '/admin' : '/dashboard'} className="text-sm text-gray-600 hidden lg:flex items-center gap-2 ml-2 hover:text-[#1e3a8a] transition-colors">
                  Halo, <strong className="text-gray-900">{session.user?.name}</strong> 
                  <span className="px-2 py-0.5 bg-blue-100/50 border border-blue-200 text-[#1e3a8a] text-xs font-semibold rounded-md">
                    {session.user?.role}
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-600 hover:text-[#1e3a8a] px-4 py-2.5 text-sm font-semibold transition-colors duration-200">
                  Login
                </Link>
                <Link href="/register" className="bg-[#1e3a8a]/90 hover:bg-[#1e3a8a] text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] hover:shadow-[0_6px_20px_rgba(30,58,138,0.23)] hover:-translate-y-0.5 transition-all duration-300 border border-white/10">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}