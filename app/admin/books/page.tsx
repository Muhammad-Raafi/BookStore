'use client'

import { useState, useEffect } from 'react'

type Book = {
  id: number
  title: string
  author: string | null
  price: number
  stock: number
  imageUrl: string | null
  categoryId: number
  category: { name: string }
}

type Category = {
  id: number
  name: string
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')

  const [form, setForm] = useState({
    title: '', author: '', description: '', price: '', stock: '', imageUrl: '', categoryId: ''
  })

  const fetchData = async () => {
    const [booksRes, catsRes] = await Promise.all([
      fetch(`/api/admin/books?page=${page}&limit=10&search=${search}`), 
      fetch('/api/admin/categories')
    ])
    
    const booksJson = await booksRes.json()
    
    setBooks(booksJson.data)
    setTotalPages(booksJson.meta.totalPages)
    setCategories(await catsRes.json())
  }

  useEffect(() => {
    setPage(1)
  }, [search])

  useEffect(() => {
    fetchData()
  }, [page, search])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('author', form.author)
    formData.append('description', form.description)
    formData.append('price', form.price)
    formData.append('stock', form.stock)
    formData.append('categoryId', form.categoryId)
    if (imageFile) formData.append('image', imageFile)

    const url = editingId ? `/api/admin/books/${editingId}` : '/api/admin/books'
    const method = editingId ? 'PUT' : 'POST'

    await fetch(url, { method, body: formData })
    closeModal()
    fetchData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus buku ini?')) return
    await fetch(`/api/admin/books/${id}`, { method: 'DELETE' })
    fetchData()
  }

  const openEditModal = (book: Book) => {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author || '',
      description: '',
      price: book.price.toString(),
      stock: book.stock.toString(),
      imageUrl: book.imageUrl || '',
      categoryId: book.categoryId.toString()
    })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingId(null)
    setImageFile(null)
    setForm({ title: '', author: '', description: '', price: '', stock: '', imageUrl: '', categoryId: '' })
  }

  // Fungsi untuk menambah/mengurangi stok dengan tombol +/- di form modal
  const adjustStock = (amount: number) => {
    const currentStock = parseInt(form.stock) || 0
    const newStock = Math.max(0, currentStock + amount) // Tidak boleh minus
    setForm({ ...form, stock: newStock.toString() })
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Buku</h1>
          <p className="text-gray-500">Kelola katalog buku toko kamu.</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </div>
            <input
              type="text"
              placeholder="Cari judul/penulis..."
              className="w-full pl-9 pr-4 py-2.5 bg-white/60 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-2.5 px-6 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all whitespace-nowrap"
          >
            + Tambah Buku
          </button>
        </div>
      </div>

      {/* Tabel Buku */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden mb-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/40 border-b border-white/60">
              <th className="px-6 py-4 font-semibold text-gray-700">Buku</th>
              <th className="px-6 py-4 font-semibold text-gray-700">Kategori</th>
              <th className="px-6 py-4 font-semibold text-gray-700">Harga</th>
              <th className="px-6 py-4 font-semibold text-gray-700">Stok</th>
              <th className="px-6 py-4 font-semibold text-gray-700 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">Buku tidak ditemukan.</td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.id} className="border-b border-white/30 hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {book.imageUrl ? (
                        <img src={book.imageUrl} alt={book.title} className="w-10 h-14 object-cover rounded-md shadow-sm" />
                      ) : (
                        <div className="w-10 h-14 bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-400">No Img</div>
                      )}
                      <div>
                        <div className="font-semibold text-gray-900">{book.title}</div>
                        <div className="text-sm text-gray-500">{book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    <span className="px-3 py-1 bg-blue-100/50 text-[#1e3a8a] rounded-full text-xs font-medium">
                      {book.category.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">Rp {book.price.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-gray-700 font-semibold">
                    <span className={book.stock === 0 ? 'text-red-500' : 'text-gray-900'}>
                      {book.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button onClick={() => openEditModal(book)} className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-semibold transition-all duration-200">Edit</button>
                    <button onClick={() => handleDelete(book.id)} className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg text-sm font-semibold transition-all duration-200">Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Admin */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl bg-white/60 border border-white/60 text-gray-700 font-medium hover:bg-white disabled:opacity-50 transition-all"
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
            className="px-4 py-2 rounded-xl bg-white/60 border border-white/60 text-gray-700 font-medium hover:bg-white disabled:opacity-50 transition-all"
          >
            Selanjutnya
          </button>
        </div>
      )}

      {/* MODAL TAMBAH/EDIT BUKU */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
          <div className="bg-white/80 backdrop-blur-2xl w-full max-w-2xl rounded-[2rem] shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] border border-white/60 overflow-hidden">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingId ? 'Edit Buku' : 'Tambah Buku Baru'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Judul Buku</label>
                    <input required type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-4 py-2.5 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 placeholder-gray-400" placeholder="Masukkan judul buku" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Penulis</label>
                    <input type="text" value={form.author} onChange={e => setForm({...form, author: e.target.value})} className="w-full px-4 py-2.5 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 placeholder-gray-400" placeholder="Nama penulis" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                  <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-2.5 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none resize-none text-gray-900 placeholder-gray-400" placeholder="Sinopsis atau deskripsi buku..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                    <input required type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-full px-4 py-2.5 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 placeholder-gray-400" placeholder="Contoh: 85000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                    
                    {/* UI BARU UNTUK STOK: DENGAN TOMBOL - DAN + */}
                    <div className="flex items-center bg-white/50 border border-white/60 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#1e3a8a]/30 transition-all">
                      <button 
                        type="button"
                        onClick={() => adjustStock(-1)}
                        className="px-3 py-2.5 text-gray-500 hover:text-[#1e3a8a] hover:bg-white/80 transition-colors"
                      >
                        -
                      </button>
                      <input 
                        required 
                        type="number" 
                        value={form.stock} 
                        onChange={e => setForm({...form, stock: e.target.value})} 
                        className="flex-1 w-full text-center bg-transparent outline-none text-gray-900 font-medium placeholder-gray-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                        placeholder="0" 
                      />
                      <button 
                        type="button"
                        onClick={() => adjustStock(1)}
                        className="px-3 py-2.5 text-gray-500 hover:text-[#1e3a8a] hover:bg-white/80 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                    <select required value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} className="w-full px-4 py-2.5 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 cursor-pointer">
                      <option value="" disabled className="text-gray-400">Pilih Kategori...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id} className="text-gray-900">{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Gambar</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={e => {
                        if (e.target.files && e.target.files[0]) {
                          setImageFile(e.target.files[0])
                        }
                      }} 
                      className="w-full px-4 py-2 bg-white/50 border border-white/60 rounded-xl focus:ring-2 focus:ring-[#1e3a8a]/30 outline-none text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#1e3a8a]/10 file:text-[#1e3a8a] hover:file:bg-[#1e3a8a]/20 cursor-pointer" 
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-white/40">
                  <button type="button" onClick={closeModal} className="px-6 py-2.5 text-gray-600 font-medium hover:bg-white/50 rounded-xl transition-all">Batal</button>
                  <button type="submit" className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-2.5 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all">Simpan Data</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}