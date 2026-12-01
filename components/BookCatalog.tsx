'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

type Book = {
  id: number
  title: string
  author: string | null
  price: number
  imageUrl: string | null
  category: { name: string }
}

type Category = {
  id: number
  name: string
}

export default function BookCatalog() {
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const fetchCategories = async () => {
      const res = await fetch('/api/admin/categories')
      if (res.ok) {
        setCategories(await res.json())
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search, selectedCategory])

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      
      let url = `/api/books?search=${search}&page=${page}&limit=8`
      if (selectedCategory) {
        url += `&categoryId=${selectedCategory}`
      }

      const res = await fetch(url)
      const json = await res.json()
      
      setBooks(json.data)
      setTotalPages(json.meta.totalPages)
      setLoading(false)
    }

    const delayDebounceFn = setTimeout(() => {
      fetchBooks()
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [search, selectedCategory, page])

  return (
    <div>
      {/* Search Bar */}
      <div className="max-w-xl mx-auto mb-8 relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </div>
        <input
          type="text"
          placeholder="Cari judul buku atau penulis..."
          className="w-full pl-12 pr-4 py-4 bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus:bg-white/90 focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 transition-all duration-300"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            selectedCategory === null 
              ? 'bg-[#1e3a8a] text-white shadow-md' 
              : 'bg-white/60 text-gray-600 border border-white/60 hover:bg-white'
          }`}
        >
          Semua Kategori
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === cat.id 
                ? 'bg-[#1e3a8a] text-white shadow-md' 
                : 'bg-white/60 text-gray-600 border border-white/60 hover:bg-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid Buku */}
      {loading ? (
        <div className="text-center text-gray-500 py-10">Memuat katalog buku...</div>
      ) : books.length === 0 ? (
        <div className="text-center text-gray-500 py-10 bg-white/40 backdrop-blur-sm rounded-3xl border border-white/60">
          Buku tidak ditemukan. Coba kata kunci atau kategori lain.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-10">
            {books.map((book) => (
              <Link href={`/books/${book.id}`} key={book.id} className="group">
                <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(30,58,138,0.1)] hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                  
                  {/* Gambar Buku (Tanpa Label) */}
                  <div className="aspect-[2/3] w-full rounded-xl overflow-hidden mb-4 bg-gray-100 relative">
                    {book.imageUrl ? (
                      <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Img</div>
                    )}
                  </div>

                  {/* Info Buku */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900 line-clamp-2 leading-tight mb-1">{book.title}</h3>
                      <p className="text-sm text-gray-500 mb-3">{book.author || 'Anonim'}</p>
                      
                      {/* LABEL KATEGORI DIPINDAH KE SINI */}
                      <div className="mb-3">
                        <span className="px-2.5 py-1 bg-blue-50 text-[#1e3a8a] rounded-md text-[11px] font-bold uppercase tracking-wider border border-blue-100">
                          {book.category.name}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-lg font-bold text-[#1e3a8a]">
                      Rp {book.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl bg-white/60 border border-white/60 text-gray-700 font-medium hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Sebelumnya
              </button>
              
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-xl font-medium transition-all ${
                      page === p 
                        ? 'bg-[#1e3a8a] text-white shadow-md' 
                        : 'bg-white/60 border border-white/60 text-gray-700 hover:bg-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl bg-white/60 border border-white/60 text-gray-700 font-medium hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Selanjutnya
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}