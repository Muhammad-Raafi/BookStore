import BookCatalog from '@/components/BookCatalog'

export default function UserDashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Katalog Buku</h1>
        <p className="text-gray-500">Temukan buku favoritmu dan mulai belanja.</p>
      </div>
      <BookCatalog />
    </div>
  )
}