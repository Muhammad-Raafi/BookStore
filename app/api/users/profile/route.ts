import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function PUT(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const userId = parseInt(session.user.id)
    const { name, email, password } = await req.json()

    if (!name || !email) {
      return NextResponse.json({ message: 'Nama dan Email wajib diisi' }, { status: 400 })
    }

    // Cek apakah email baru sudah dipakai orang lain
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email,
        NOT: { id: userId }
      }
    })

    if (existingUser) {
      return NextResponse.json({ message: 'Email sudah digunakan oleh user lain' }, { status: 400 })
    }

    // Siapkan data yang mau diupdate
    let updateData: any = { name, email }

    // Jika user mengisi password baru, hash dulu
    if (password && password.length > 0) {
      if (password.length < 6) {
        return NextResponse.json({ message: 'Password minimal 6 karakter' }, { status: 400 })
      }
      updateData.password = await bcrypt.hash(password, 10)
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData
    })

    return NextResponse.json({ message: 'Profil berhasil diupdate' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Gagal mengupdate profil' }, { status: 500 })
  }
}