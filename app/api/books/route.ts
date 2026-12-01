import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const categoryId = searchParams.get('categoryId')
    
    // Pagination Parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '8')
    const skip = (page - 1) * limit

    // Filter Query
    const whereClause = {
      AND: [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { author: { contains: search, mode: 'insensitive' as const } },
          ]
        },
        categoryId ? { categoryId: parseInt(categoryId) } : {}
      ]
    }

    // Ambil data buku dan hitung totalnya
    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where: whereClause,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: skip,
        take: limit,
      }),
      prisma.book.count({ where: whereClause })
    ])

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