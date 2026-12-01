import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// GET: Ambil semua buku (dengan Pagination & Search)
export async function GET(req: Request) {
  try {
    // 1. Cek Otorisasi Admin
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // 2. Tangkap Parameter Query
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // 3. Query Database
    const whereClause = {
      OR: [
        { title: { contains: search, mode: 'insensitive' as const } },
        { author: { contains: search, mode: 'insensitive' as const } },
      ]
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where: whereClause,
        include: { category: true },
        orderBy: { id: 'desc' },
        skip: skip,
        take: limit,
      }),
      prisma.book.count({ where: whereClause })
    ])

    // 4. Kembalikan Response
    return NextResponse.json({
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengambil data buku' }, { status: 500 })
  }
}

// POST: Tambah buku baru (Tidak ada perubahan)
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const formData = await req.formData()
    const title = formData.get('title') as string
    const author = formData.get('author') as string
    const description = formData.get('description') as string
    const price = formData.get('price') as string
    const stock = formData.get('stock') as string
    const categoryId = formData.get('categoryId') as string
    const imageFile = formData.get('image') as File | null

    if (!title || !price || !categoryId) {
      return NextResponse.json({ message: 'Judul, Harga, dan Kategori wajib diisi' }, { status: 400 })
    }

    let imageUrl = null

    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`
      const filename = `${uniqueSuffix}-${imageFile.name.replace(/\s+/g, '_')}`
      const uploadDir = path.join(process.cwd(), 'public/uploads')
      
      await mkdir(uploadDir, { recursive: true })
      await writeFile(path.join(uploadDir, filename), buffer)
      imageUrl = `/uploads/${filename}`
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        description,
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        imageUrl,
        categoryId: parseInt(categoryId)
      }
    })

    return NextResponse.json(book, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Gagal menambah buku' }, { status: 500 })
  }
}