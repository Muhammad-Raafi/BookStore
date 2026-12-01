export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Admin</h1>
      <p className="text-gray-500 mb-8">Selamat datang di pusat kontrol BookStore.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-gray-500 font-medium mb-1">Total Buku</h3>
          <p className="text-3xl font-bold text-[#1e3a8a]">0</p>
        </div>
        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-gray-500 font-medium mb-1">Total Kategori</h3>
          <p className="text-3xl font-bold text-[#1e3a8a]">0</p>
        </div>
        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-gray-500 font-medium mb-1">Pesanan Masuk</h3>
          <p className="text-3xl font-bold text-[#1e3a8a]">0</p>
        </div>
      </div>
    </div>
  )
}