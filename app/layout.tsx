"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Navbar from "@/components/Navbar";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

function NavbarWrapper() {
  const pathname = usePathname();
  
  // Cek halaman yang tidak boleh menampilkan Navbar utama
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminPage = pathname.startsWith("/admin");
  const isDashboardPage = pathname.startsWith("/dashboard"); 

  if (isAuthPage || isAdminPage || isDashboardPage) return null;
  
  return <Navbar />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Suspense fallback={null}>
            <NavbarWrapper />
          </Suspense>
          <main className="min-h-screen bg-gray-50">{children}</main>
        </Providers>
      </body>
    </html>
  );
}