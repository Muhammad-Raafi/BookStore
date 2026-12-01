'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type CartItem = {
  id: number
  title: string
  price: number
  imageUrl: string | null
  quantity: number
}

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [stockError, setStockError] = useState<string | null>(null)

  useEffect(() => {
    const loadCartAndValidate = async () => {
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]')
      
      if (savedCart.length > 0) {
        const res = await fetch('/api/books')
        const json = await res.json()
        const books = json.data // Sesuaikan dengan format API baru
        
        let errorMsg = null;

        const validatedCart = savedCart.map((item: CartItem) => {
          const dbBook = books.find((b: any) => b.id === item.id)
          if (dbBook && dbBook.stock < item.quantity) {
            errorMsg = `Stok untuk buku "${item.title}" tidak mencukupi (Sisa: ${dbBook.stock}). Silakan kurangi jumlahnya.`
          }
          return item
        })

        setCart(validatedCart)
        if (errorMsg) setStockError(errorMsg)
      } else {
        setCart([])
      }
      setLoading(false)
    }
    
    loadCartAndValidate()
  }, [])

  const updateQuantity = (id: number, delta: number) => {
    setStockError(null)
    const newCart = cart.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) }
      }
      return item
    })
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
    window.dispatchEvent(new Event('cartUpdated'))
  }

  const removeItem = (id: number) => {
    setStockError(null)
    const newCart = cart.filter(item => item.id !== id)
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
    window.dispatchEvent(new Event('cartUpdated'))
  }

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  if (loading) return <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">Memuat keranjang...</div>

  return (
    <div className="min-h-screen bg-[#faf9f6] py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* TOMBOL KEMBALI */}
        <div className="mb-6">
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

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Keranjang Belanja</h1>

        {cart.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 p-12 text-center shadow-sm">
            <p className="text-gray-500 mb-6">Keranjangmu masih kosong.</p>
            <Link href="/" className="bg-[#1e3a8a] text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:bg-[#152c6b] transition-all">
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/60 p-4 flex gap-4 shadow-sm items-center">
                  <div className="w-20 h-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 line-clamp-1">{item.title}</h3>
                    <p className="text-[#1e3a8a] font-semibold mt-1">Rp {item.price.toLocaleString('id-ID')}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-white/50 rounded-lg border border-white/60">
                      <button onClick={() => updateQuantity(item.id, -1)} className="px-3 py-1 text-gray-600 hover:text-[#1e3a8a]">-</button>
                      <span className="w-8 text-center font-medium text-gray-900">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="px-3 py-1 text-gray-600 hover:text-[#1e3a8a]">+</button>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 p-6 shadow-sm sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Ringkasan Belanja</h2>
                <div className="space-y-3 mb-6 border-b border-gray-200/50 pb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Item</span>
                    <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                  <div className="flex justify-between text-gray-900 font-bold text-lg">
                    <span>Total Harga</span>
                    <span className="text-[#1e3a8a]">Rp {totalPrice.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {stockError && (
                  <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                    {stockError}
                  </div>
                )}
                
                <button
                  onClick={() => router.push('/checkout')}
                  disabled={!!stockError}
                  className="w-full bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-semibold py-4 rounded-xl shadow-[0_8px_20px_0_rgba(30,58,138,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Lanjut ke Pembayaran
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}