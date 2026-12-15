export default function CategoryFilter({ categories, activeCategory, setActiveCategory }) {
  return (
    <div className="bg-white border-b overflow-x-auto">
      <div className="flex px-5 gap-1 max-w-2xl mx-auto w-max min-w-full">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`whitespace-nowrap px-3 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeCategory === cat
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  )
}
