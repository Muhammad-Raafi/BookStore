'use client'

import { useState, useEffect } from 'react'

type Order = {
  id: number
  totalPrice: number
  status: string
  createdAt: string
  user: { name: string, email: string }
  items: { quantity: number, book: { title: string } }[]
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = async () => {
    const res = await fetch('/api/admin/orders')
    setOrders(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleStatusChange = async (id: number, newStatus: string) => {
    // Optimistic Update
    setOrders(orders.map(order => order.id === id ? { ...order, status: newStatus } : order))
    
    await fetch(`/api/admin/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
  }

  if (loading) return <div className="p-10 text-center text-gray-500">Memuat pesanan...</div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Daftar Pesanan</h1>
        <p className="text-gray-500">Lihat semua pesanan yang masuk dari user.</p>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 p-10 text-center text-gray-500">
            Belum ada pesanan masuk.
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6">
              <div className="flex justify-between items-start border-b border-white/60 pb-4 mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">Order #{order.id}</h3>
                  <p className="text-sm text-gray-500">Oleh: {order.user.name} ({order.user.email})</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  {/* Dropdown Ubah Status */}
                  <select 
                    value={order.status} 
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase outline-none cursor-pointer border transition-colors ${
                      order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                      order.status === 'PAID' ? 'bg-green-100 text-green-700 border-green-200' :
                      order.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' :
                      'bg-gray-100 text-gray-700 border-gray-200'
                    }`}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID (Lunas)</option>
                    <option value="CANCELLED">CANCELLED (Batal)</option>
                  </select>
                  
                  <p className="font-bold text-[#1e3a8a] text-lg">Rp {order.totalPrice.toLocaleString('id-ID')}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-700 mb-2">Item yang dibeli:</p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-gray-600 bg-white/40 p-2 rounded-lg">
                    <span>{item.book.title}</span>
                    <span className="font-medium">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}