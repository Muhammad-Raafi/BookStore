'use client'

import { useRouter } from 'next/navigation'

export default function AboutPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#faf9f6] py-20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        
        {/* TOMBOL KEMBALI */}
        <div className="mb-8">
          <button 
            onClick={() => router.back()} 
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl text-gray-700 font-medium hover:bg-white/90 hover:text-[#1e3a8a] transition-all shadow-sm group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali
          </button>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-gray-900 mb-6">Tentang BookStore</h1>
          <p className="text-xl text-gray-500">Membawa literasi lebih dekat ke kehidupanmu.</p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-12">
          <div className="prose prose-blue max-w-none text-gray-600">
            <p className="text-lg leading-relaxed mb-6">
              BookStore didirikan pada tahun 2026 dengan satu misi sederhana: membuat buku berkualitas dapat diakses oleh siapa saja, di mana saja. Kami percaya bahwa membaca adalah jendela dunia yang tidak boleh tertutup oleh batasan ruang dan waktu.
            </p>
            <p className="text-lg leading-relaxed mb-10">
              Kami bekerja sama dengan berbagai penerbit lokal dan internasional untuk memastikan kamu selalu mendapatkan koleksi buku terbaru, original, dan dengan harga terbaik. Layanan <strong>QRIS</strong> kami hadir untuk memberikan rasa aman dan nyaman saat berbelanja.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-white/50 rounded-2xl p-6 border border-white/60 text-center">
              <h3 className="text-3xl font-bold text-[#1e3a8a] mb-1">10.000+</h3>
              <p className="text-gray-500">Koleksi Buku</p>
            </div>
            <div className="bg-white/50 rounded-2xl p-6 border border-white/60 text-center">
              <h3 className="text-3xl font-bold text-[#1e3a8a] mb-1">50.000+</h3>
              <p className="text-gray-500">Pembaca Bahagia</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}