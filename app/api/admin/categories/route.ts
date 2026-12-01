import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

// GET: Ambil semua kategori
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'desc' }
    })
    return NextResponse.json(categories)
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengambil data' }, { status: 500 })
  }
}

// POST: Tambah kategori baru
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { name, description } = await req.json()

    if (!name) {
      return NextResponse.json({ message: 'Nama kategori wajib diisi' }, { status: 400 })
    }

    // Validasi Minimal 50 Karakter
    if (!description || description.length < 50) {
      return NextResponse.json({ message: 'Deskripsi kategori minimal 50 karakter' }, { status: 400 })
    }

    const category = await prisma.category.create({
      data: { name, description }
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    return NextResponse.json({ message: 'Gagal membuat kategori' }, { status: 500 })
  }
}