import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json()

    if (!name || !email || !message) {
      return NextResponse.json({ message: 'Semua kolom wajib diisi' }, { status: 400 })
    }

    await prisma.message.create({
      data: { name, email, message }
    })

    return NextResponse.json({ message: 'Pesan berhasil dikirim' }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengirim pesan' }, { status: 500 })
  }
}