'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

type Book = {
  id: number
  title: string
  author: string | null
  description: string | null
  price: number
  stock: number
  imageUrl: string | null
  category: { name: string }
}

export default function BookDetailClient({ id }: { id: string }) {
  const router = useRouter()
  const { data: session } = useSession()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBook = async () => {
      const res = await fetch(`/api/books`)
      const data = await res.json()
      // Perhatikan: API books sekarang mengembalikan { data, meta }, jadi kita ambil .data
      const foundBook = data.data.find((b: Book) => b.id === parseInt(id))
      
      if (foundBook) {
        setBook(foundBook)
      } else {
        router.push('/')
      }
      setLoading(false)
    }
    fetchBook()
  }, [id, router])

  const addToCart = () => {
    if (!book) return
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]')
    const existingItem = existingCart.find((item: any) => item.id === book.id)
    
    if (existingItem) {
      existingItem.quantity += 1
    } else {
      existingCart.push({
        id: book.id,
        title: book.title,
        price: book.price,
        imageUrl: book.imageUrl,
        quantity: 1
      })
    }

    localStorage.setItem('cart', JSON.stringify(existingCart))
    window.dispatchEvent(new Event('cartUpdated'))
    router.push('/cart')
  }

  if (loading) return <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">Memuat...</div>
  if (!book) return null

  const isAdmin = session?.user?.role === 'ADMIN'

  return (
    <div className="min-h-screen bg-[#faf9f6] py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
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

        <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-12 flex flex-col md:flex-row gap-12">
          <div className="w-full md:w-1/3 flex-shrink-0">
            <div className="aspect-[2/3] w-full rounded-2xl overflow-hidden shadow-2xl bg-gray-100">
              {book.imageUrl ? (
                <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Img</div>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <div className="mb-2">
              <span className="px-3 py-1 bg-blue-100/50 text-[#1e3a8a] rounded-full text-xs font-bold uppercase tracking-wider">
                {book.category.name}
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{book.title}</h1>
            <p className="text-lg text-gray-500 mb-6">Oleh: <span className="font-semibold text-gray-700">{book.author || 'Anonim'}</span></p>
            
            <div className="text-3xl font-bold text-[#1e3a8a] mb-8">
              Rp {book.price.toLocaleString('id-ID')}
            </div>

            <div className="prose prose-blue mb-8 text-gray-600">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sinopsis</h3>
              <p>{book.description || 'Belum ada deskripsi untuk buku ini.'}</p>
            </div>

            <div className="flex items-center gap-4 mt-auto">
              <div className="text-sm text-gray-500">
                Stok: <span className="font-bold text-gray-900">{book.stock}</span>
              </div>
              
              {isAdmin ? (
                <div className="flex-1 bg-yellow-50 border border-yellow-200 text-yellow-700 py-4 px-8 rounded-2xl font-semibold text-center flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
                  Anda login sebagai Admin
                </div>
              ) : (
                <button
                  onClick={addToCart}
                  disabled={book.stock === 0}
                  className="flex-1 bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-semibold py-4 px-8 rounded-2xl shadow-[0_8px_20px_0_rgba(30,58,138,0.3)] hover:shadow-[0_12px_25px_rgba(30,58,138,0.4)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:transform-none flex justify-center items-center gap-2"
                >
                  {book.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}