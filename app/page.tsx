import Link from 'next/link'
import { auth } from '@/lib/auth'
import { Suspense } from 'react'
import { connection } from 'next/server'
import BookCatalog from '../components/BookCatalog'

async function HomeContent() {
  await connection()
  const session = await auth()

  return (
    <>
      {/* Hero Section (Hanya untuk yang belum login) */}
      {!session && (
        <section className="relative pt-24 pb-20 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
          <div className="absolute -top-40 right-0 w-96 h-96 bg-[#e8f0fe] rounded-full mix-blend-multiply filter blur-3xl opacity-60"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#fce8e6] rounded-full mix-blend-multiply filter blur-3xl opacity-60"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6 leading-tight">
              Temukan Buku Favoritmu, <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1e3a8a] to-[#312e81]">
                Mulai Petualangan Baru.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 mb-10">
              Koleksi buku terlengkap dengan harga terbaik. Pesan sekarang, bayar di tempat, dan nikmati bacaanmu.
            </p>
            
            <div className="flex justify-center gap-4">
              <Link href="/register" className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-3.5 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] hover:shadow-[0_6px_20px_rgba(30,58,138,0.23)] hover:-translate-y-0.5 transition-all duration-300">
                Daftar Sekarang
              </Link>
              <Link href="/login" className="bg-white text-gray-700 border border-gray-200 font-medium py-3.5 px-8 rounded-xl hover:bg-gray-50 hover:-translate-y-0.5 transition-all duration-300 shadow-sm">
                Masuk ke Akun
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Katalog Section (Selalu tampil) */}
      <section className={`relative ${session ? 'pt-12' : 'py-16'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {session && (
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-block bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-semibold py-3 px-8 rounded-xl shadow-lg transition-all">
                Masuk ke Dashboard Belanja
              </Link>
            </div>
          )}
          
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Katalog Buku Kami</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Jelajahi koleksi buku terbaik yang bisa kamu miliki.</p>
          </div>
          
          <BookCatalog />
        </div>
      </section>
    </>
  )
}

export default function Home() {
  return (
    <div className="bg-[#faf9f6] min-h-screen">
      <Suspense fallback={<div className="text-center py-20 text-[#1e3a8a]">Memuat...</div>}>
        <HomeContent />
      </Suspense>
    </div>
  )
}