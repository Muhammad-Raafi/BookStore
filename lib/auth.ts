import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "./prisma"
import bcrypt from "bcryptjs"
import { authConfig } from "../auth.config" // Impor konfigurasi ringan

// Deklarasi tipe tetap di sini
declare module "next-auth" {
  interface User {
    role?: string
  }
  interface Session {
    user: User & {
      role?: string
      id?: string
    }
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig, // Gunakan konfigurasi dasar
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })

        if (!user) return null

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!isPasswordValid) return null

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        }
      }
    })
  ],
  // Callback tetap menggunakan yang ada di authConfig
})