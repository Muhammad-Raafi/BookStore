import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// PUT: Edit Buku
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const formData = await req.formData()
    
    const title = formData.get('title') as string
    const author = formData.get('author') as string
    const description = formData.get('description') as string
    const price = formData.get('price') as string
    const stock = formData.get('stock') as string
    const categoryId = formData.get('categoryId') as string
    const imageFile = formData.get('image') as File | null

    let updateData: any = {
      title,
      author,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId: parseInt(categoryId)
    }

    // Jika user mengupload gambar baru, proses filenya
    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`
      const filename = `${uniqueSuffix}-${imageFile.name.replace(/\s+/g, '_')}`
      const uploadDir = path.join(process.cwd(), 'public/uploads')
      
      await mkdir(uploadDir, { recursive: true })
      await writeFile(path.join(uploadDir, filename), buffer)
      
      updateData.imageUrl = `/uploads/${filename}`
    }

    const book = await prisma.book.update({
      where: { id: parseInt(id) },
      data: updateData
    })

    return NextResponse.json(book)
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengupdate buku' }, { status: 500 })
  }
}

// DELETE: Hapus Buku
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    await prisma.book.delete({
      where: { id: parseInt(id) }
    })

    return NextResponse.json({ message: 'Buku berhasil dihapus' })
  } catch (error) {
    return NextResponse.json({ message: 'Gagal menghapus buku' }, { status: 500 })
  }
}