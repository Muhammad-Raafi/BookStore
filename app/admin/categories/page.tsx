'use client'

import { useState, useEffect } from 'react'

type Category = {
  id: number
  name: string
  description: string | null
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  
  // State Form Tambah
  const [newCategory, setNewCategory] = useState({ name: '', description: '' })
  
  // State Modal Edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editForm, setEditForm] = useState({ name: '', description: '' })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchCategories = async () => {
    const res = await fetch('/api/admin/categories')
    const data = await res.json()
    setCategories(data)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // Fungsi Tambah Kategori
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (newCategory.description.length < 50) {
      setError('Deskripsi kategori minimal 50 karakter.')
      return
    }

    setLoading(true)
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCategory)
    })

    const data = await res.json()

    if (res.ok) {
      setNewCategory({ name: '', description: '' })
      fetchCategories()
    } else {
      setError(data.message || 'Terjadi kesalahan')
    }
    setLoading(false)
  }

  // Fungsi Hapus Kategori
  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus kategori ini?')) return
    
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    const data = await res.json()
    
    if (!res.ok) {
      alert(data.message) // Tampilkan pesan jika gagal (misal karena masih ada buku)
    } else {
      fetchCategories()
    }
  }

  // Fungsi Buka Modal Edit
  const openEditModal = (cat: Category) => {
    setEditingCategory(cat)
    setEditForm({ name: cat.name, description: cat.description || '' })
    setIsEditModalOpen(true)
  }

  // Fungsi Submit Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCategory) return
    
    if (editForm.description.length < 50) {
      alert('Deskripsi kategori minimal 50 karakter.')
      return
    }

    const res = await fetch(`/api/admin/categories/${editingCategory.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm)
    })

    if (res.ok) {
      setIsEditModalOpen(false)
      fetchCategories()
    } else {
      const data = await res.json()
      alert(data.message)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Kategori Buku</h1>
          <p className="text-gray-500">Kelola daftar kategori untuk toko buku kamu.</p>
        </div>
      </div>

      {/* Form Tambah Kategori */}
      <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
              <input
                type="text"
                placeholder="Misal: Fiksi, Sains"
                className="w-full px-4 py-3 bg-white/50 border border-white/60 rounded-xl focus:bg-white/80 focus:ring-2 focus:ring-[#1e3a8a]/30 transition-all outline-none text-gray-900"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                disabled={loading}
                required
              />
            </div>
            
            <div>
              <label className="flex justify-between items-center text-sm font-medium text-gray-700 mb-1">
                <span>Deskripsi Kategori</span>
                <span className={`text-xs ${newCategory.description.length < 50 ? 'text-red-500' : 'text-green-500'}`}>
                  {newCategory.description.length}/50
                </span>
              </label>
              <textarea
                placeholder="Jelaskan secara singkat tentang kategori ini (minimal 50 karakter)..."
                rows={2}
                className="w-full px-4 py-3 bg-white/50 border border-white/60 rounded-xl focus:bg-white/80 focus:ring-2 focus:ring-[#1e3a8a]/30 transition-all outline-none resize-none text-gray-900"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-3 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Tambah Kategori'}
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Kategori */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/40 border-b border-white/60">
              <th className="px-6 py-4 font-semibold text-gray-700 w-16">No</th>
              <th className="px-6 py-4 font-semibold text-gray-700 w-1/4">Nama Kategori</th>
              <th className="px-6 py-4 font-semibold text-gray-700">Deskripsi</th>
              <th className="px-6 py-4 font-semibold text-gray-700 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-gray-500">
                  Belum ada kategori. Silakan tambah di atas.
                </td>
              </tr>
            ) : (
              categories.map((cat, index) => (
                <tr key={cat.id} className="border-b border-white/30 hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4 text-gray-600">{index + 1}</td>
                  <td className="px-6 py-4 text-gray-900 font-medium">{cat.name}</td>
                  <td className="px-6 py-4 text-gray-500 text-sm line-clamp-2">{cat.description || '-'}</td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button 
                      onClick={() => openEditModal(cat)} 
                      className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-semibold transition-all duration-200"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(cat.id)} 
                      className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg text-sm font-semibold transition-all duration-200"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL EDIT KATEGORI */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
          <div className="bg-white/90 backdrop-blur-2xl w-full max-w-lg rounded-[2rem] shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] border border-white/60 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Kategori</h2>
            
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white/50 border border-white/60 rounded-xl focus:bg-white/80 focus:ring-2 focus:ring-[#1e3a8a]/30 transition-all outline-none text-gray-900"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>
              
              <div>
                <label className="flex justify-between items-center text-sm font-medium text-gray-700 mb-1">
                  <span>Deskripsi Kategori</span>
                  <span className={`text-xs ${editForm.description.length < 50 ? 'text-red-500' : 'text-green-500'}`}>
                    {editForm.description.length}/50
                  </span>
                </label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 bg-white/50 border border-white/60 rounded-xl focus:bg-white/80 focus:ring-2 focus:ring-[#1e3a8a]/30 transition-all outline-none resize-none text-gray-900"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-white/40">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-6 py-2.5 text-gray-600 font-medium hover:bg-white/50 rounded-xl transition-all">Batal</button>
                <button type="submit" className="bg-[#1e3a8a] hover:bg-[#152c6b] text-white font-medium py-2.5 px-8 rounded-xl shadow-[0_4px_14px_0_rgba(30,58,138,0.39)] transition-all">Simpan Perubahan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}