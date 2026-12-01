import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { status } = await req.json()
    const orderId = parseInt(id)

    // Ambil data order lama untuk mengecek status sebelumnya
    const currentOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    })

    if (!currentOrder) {
      return NextResponse.json({ message: 'Pesanan tidak ditemukan' }, { status: 404 })
    }

    // Jika status diubah menjadi CANCELLED dan sebelumnya bukan CANCELLED
    // Maka kembalikan stok buku
    if (status === 'CANCELLED' && currentOrder.status !== 'CANCELLED') {
      await prisma.$transaction(async (tx) => {
        // 1. Update status
        await tx.order.update({
          where: { id: orderId },
          data: { status }
        })

        // 2. Kembalikan stok
        for (const item of currentOrder.items) {
          await tx.book.update({
            where: { id: item.bookId },
            data: { stock: { increment: item.quantity } }
          })
        }
      })
    } else {
      // Jika hanya update status biasa (misal PENDING ke PAID)
      await prisma.order.update({
        where: { id: orderId },
        data: { status }
      })
    }

    return NextResponse.json({ message: 'Status berhasil diupdate' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Gagal mengupdate status' }, { status: 500 })
  }
}