import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

// PUT: Edit Kategori
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { name, description } = await req.json()

    if (!name) {
      return NextResponse.json({ message: 'Nama kategori wajib diisi' }, { status: 400 })
    }
    
    if (!description || description.length < 50) {
      return NextResponse.json({ message: 'Deskripsi kategori minimal 50 karakter' }, { status: 400 })
    }

    const category = await prisma.category.update({
      where: { id: parseInt(id) },
      data: { name, description }
    })

    return NextResponse.json(category)
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengupdate kategori' }, { status: 500 })
  }
}

// DELETE: Hapus Kategori
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Cek apakah kategori masih dipakai oleh buku
    const booksCount = await prisma.book.count({
      where: { categoryId: parseInt(id) }
    })

    if (booksCount > 0) {
      return NextResponse.json({ 
        message: `Tidak bisa menghapus. Masih ada ${booksCount} buku di kategori ini.` 
      }, { status: 400 })
    }

    await prisma.category.delete({
      where: { id: parseInt(id) }
    })

    return NextResponse.json({ message: 'Kategori berhasil dihapus' })
  } catch (error) {
    return NextResponse.json({ message: 'Gagal menghapus kategori' }, { status: 500 })
  }
}