import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return NextResponse.json({ message: 'Silakan login terlebih dahulu' }, { status: 401 })
    }

    const userId = parseInt(session.user.id)
    const { items, totalPrice } = await req.json()

    if (!items || items.length === 0) {
      return NextResponse.json({ message: 'Keranjang kosong' }, { status: 400 })
    }

    // --- VALIDASI STOK SEBELUM CHECKOUT ---
    for (const item of items) {
      const book = await prisma.book.findUnique({ where: { id: item.id } })
      
      if (!book) {
        return NextResponse.json({ message: `Buku tidak ditemukan.` }, { status: 404 })
      }
      
      if (book.stock < item.quantity) {
        return NextResponse.json({ 
          message: `Stok buku "${book.title}" tidak mencukupi. Sisa stok: ${book.stock}` 
        }, { status: 400 })
      }
    }

    // Gunakan Prisma Transaction agar aman
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalPrice,
          status: 'PENDING', // Gunakan PENDING karena pembayaran QRIS
          items: {
            create: items.map((item: any) => ({
              bookId: item.id,
              quantity: item.quantity,
              price: item.price,
            }))
          }
        }
      })

      // Kurangi stok buku
      for (const item of items) {
        await tx.book.update({
          where: { id: item.id },
          data: { stock: { decrement: item.quantity } }
        })
      }

      return newOrder
    })

    return NextResponse.json({ message: 'Checkout berhasil', orderId: order.id }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Terjadi kesalahan saat checkout' }, { status: 500 })
  }
}