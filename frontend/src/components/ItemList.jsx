import { ShoppingBag } from 'lucide-react'
import ItemCard from './ItemCard'

export default function ItemList({ items, loading, onDelete, onPurchase, onEdit }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-300 select-none">
        <ShoppingBag size={52} className="mb-3" />
        <p className="text-base font-semibold text-gray-300">장볼 품목이 없어요</p>
        <p className="text-sm mt-1 text-gray-300">오른쪽 아래 + 버튼으로 추가하세요</p>
      </div>
    )
  }

  return (
    <div className="px-5 pb-2">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {items.map((item, i) => (
          <div key={item.id}>
            <div className="px-4">
              <ItemCard item={item} onDelete={onDelete} onPurchase={onPurchase} onEdit={onEdit} />
            </div>
            {i < items.length - 1 && <div className="border-b border-gray-100 mx-4" />}
          </div>
        ))}
      </div>
    </div>
  )
}
