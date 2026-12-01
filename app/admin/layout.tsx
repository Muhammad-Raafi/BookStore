import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import AdminSidebar from './AdminSidebar'

async function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session || session.user?.role !== 'ADMIN') {
    redirect('/')
  }

  return (
    <div className="flex min-h-[calc(100vh-5rem)] bg-[#faf9f6]">
      {/* Sidebar Admin (Client Component) */}
      <AdminSidebar />

      {/* Konten Utama Admin */}
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <div className="text-[#1e3a8a] font-medium animate-pulse">Memuat Dashboard Admin...</div>
      </div>
    }>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  )
}