import { Search } from 'lucide-react'

export default function Header({ searchQuery, setSearchQuery, statusFilter, setStatusFilter, children }) {
  const filters = [
    { value: 'pending', label: '구매 예정' },
    { value: 'purchased', label: '구매 완료' },
    { value: 'all', label: '전체' },
  ]

  return (
    <header className="bg-white border-b relative">
      <div className="max-w-2xl mx-auto px-5 pt-6 pb-4">
        {children}
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-4">장보기 ToDo</h1>

        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="품목 검색..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
            />
          </div>
          <div className="flex gap-1 shrink-0">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`text-xs px-3 py-2 rounded-xl font-medium transition-colors ${
                  statusFilter === f.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
