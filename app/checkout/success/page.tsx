import Link from 'next/link'

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      
      <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/60 p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-md w-full relative z-10">
        <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-12 h-12">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Pesanan Berhasil!</h1>
        <p className="text-gray-500 mb-8">
          Terima kasih telah berbelanja. Pesananmu sedang diproses dan akan segera dikirim.
        </p>
        <Link 
          href="/" 
          className="inline-block bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-3 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}