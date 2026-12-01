'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

type Order = {
  id: number
  totalPrice: number
  status: string
  createdAt: string
  items: { quantity: number, book: { title: string, imageUrl: string | null } }[]
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/user/orders')
        if (!res.ok) throw new Error('Gagal mengambil data')
        
        const data = await res.json()
        setOrders(data)
      } catch (err) {
        setError('Terjadi kesalahan saat memuat riwayat pesanan.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchOrders()
  }, [])

  // Tampilan saat loading
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#1e3a8a]">
          <svg className="animate-spin h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="font-medium animate-pulse">Memuat riwayat pesanan...</span>
        </div>
      </div>
    )
  }

  // Tampilan jika ada error
  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 text-center">
        {error}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Riwayat Pesanan</h1>
        <p className="text-gray-500">Daftar buku yang pernah kamu beli.</p>
      </div>

      {/* Tampilan Jika Kosong (Empty State) */}
      {orders.length === 0 ? (
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] border border-white/60 p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col items-center">
          <div className="w-24 h-24 bg-blue-50 text-[#1e3a8a] rounded-full flex items-center justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-12 h-12">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Belum Ada Pesanan</h2>
          <p className="text-gray-500 mb-8 max-w-sm">
            Kamu belum pernah melakukan pembelian. Yuk, jelajahi katalog dan temukan buku favoritmu!
          </p>
          <Link 
            href="/dashboard" 
            className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-semibold py-3 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex justify-between items-start border-b border-white/60 pb-4 mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">Order #{order.id}</h3>
                  <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
                </div>
                <div className="text-right">
                  {/* Warna Badge Status */}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                    order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                    order.status === 'PAID' ? 'bg-green-100 text-green-700 border-green-200' : 
                    order.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' : 
                    'bg-gray-100 text-gray-700 border-gray-200'
                  }`}>
                    {order.status}
                  </span>
                  <p className="font-bold text-[#1e3a8a] text-lg mt-2">Rp {order.totalPrice.toLocaleString('id-ID')}</p>
                </div>
              </div>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 text-sm text-gray-700">
                    <div className="w-10 h-14 bg-gray-200 rounded-md overflow-hidden flex-shrink-0">
                      {item.book.imageUrl && <img src={item.book.imageUrl} alt="book" className="w-full h-full object-cover" />}
                    </div>
                    <span className="flex-1 font-medium">{item.book.title}</span>
                    <span className="text-gray-500 font-semibold bg-gray-100 px-2 py-1 rounded-md">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}