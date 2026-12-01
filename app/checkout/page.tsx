'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function CheckoutPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [cart, setCart] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }

    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]')
    if (savedCart.length === 0) {
      router.push('/cart')
    }
    setCart(savedCart)
  }, [status, router])

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const handleCheckout = async () => {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, totalPrice })
      })

      if (res.ok) {
        localStorage.removeItem('cart')
        window.dispatchEvent(new Event('cartUpdated'))
        router.push('/checkout/success')
      } else {
        const data = await res.json()
        setError(data.message || 'Checkout gagal')
      }
    } catch (err) {
      setError('Terjadi kesalahan pada server')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || cart.length === 0) {
    return <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">Memuat...</div>
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      
      <div className="max-w-3xl mx-auto px-4 relative z-10">
        
        {/* TOMBOL KEMBALI */}
        <div className="mb-6">
          <button 
            onClick={() => router.push('/cart')} 
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl text-gray-700 font-medium hover:bg-white/90 hover:text-[#1e3a8a] transition-all shadow-sm group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Keranjang
          </button>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Konfirmasi Pesanan</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100">{error}</div>
        )}

        <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden mb-8">
          {/* Detail Pengiriman */}
          <div className="p-6 border-b border-white/60">
            <h2 className="font-bold text-gray-900 mb-4">Detail Pengiriman</h2>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Nama Penerima: <span className="font-semibold text-gray-900">{session?.user?.name}</span></p>
              <p>Email: <span className="font-semibold text-gray-900">{session?.user?.email}</span></p>
            </div>
          </div>

          {/* Ringkasan Item */}
          <div className="p-6 border-b border-white/60">
            <h2 className="font-bold text-gray-900 mb-4">Ringkasan Item</h2>
            <div className="space-y-4 mb-6">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div>
                    <span className="font-medium text-gray-900">{item.title}</span>
                    <span className="text-gray-500 ml-2">x{item.quantity}</span>
                  </div>
                  <span className="font-semibold text-gray-900">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t border-white/60 pt-4 flex justify-between items-center">
              <span className="font-bold text-lg text-gray-900">Total Pembayaran</span>
              <span className="font-bold text-2xl text-[#1e3a8a]">Rp {totalPrice.toLocaleString('id-ID')}</span>
            </div>
          </div>

          {/* Metode Pembayaran QRIS */}
          <div className="p-6 bg-blue-50/50">
            <h2 className="font-bold text-[#1e3a8a] mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" /></svg>
              Pembayaran via QRIS
            </h2>
            <p className="text-sm text-gray-600 mb-6">Silakan scan kode QR di bawah ini menggunakan aplikasi m-banking atau e-wallet.</p>
            
            <div className="bg-white p-4 rounded-2xl shadow-md w-64 mx-auto mb-6 flex flex-col items-center border border-gray-100">
              <img 
                src="/qris.png" 
                alt="QRIS Code" 
                className="w-full h-auto object-contain mb-3"
                onError={(e) => {
                  e.currentTarget.src = 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Qr_code_01.png';
                }}
              />
              <p className="text-xs font-bold text-gray-800 text-center">Scan untuk Membayar</p>
            </div>

            <p className="text-xs text-center text-gray-500 mt-4 italic">*Pesanan akan diproses setelah Admin memverifikasi pembayaran kamu.</p>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-bold py-4 rounded-2xl shadow-[0_8px_20px_0_rgba(30,58,138,0.3)] transition-all disabled:opacity-50 text-lg flex justify-center items-center gap-2"
        >
          {loading ? 'Memproses Pesanan...' : 'Saya Sudah Bayar / Buat Pesanan'}
        </button>
      </div>
    </div>
  )
}